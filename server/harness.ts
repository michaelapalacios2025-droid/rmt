// Shared harness for the standalone Results Driven pitch copy.
//
// This serves Michael's REAL app: the built client in ../client and the
// built server actions in ./actions.js are his unmodified builds. The
// only thing this file provides is the small runtime context (`ctx`)
// the Muse platform normally supplies — a libsql database, a file-backed
// blob store, and stubs for the platform-only services (agent /
// inference / privileged), which throw a plain error if an action
// reaches for them.

import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as schema from "./schema";

export const PKG_DIR = join(dirname(fileURLToPath(import.meta.url)), "..");
export const DATA_DIR = join(PKG_DIR, "data");
export const DB_PATH = join(DATA_DIR, "app.db");
export const BLOB_DIR = join(DATA_DIR, "blobs");
const MIGRATIONS_DIR = join(PKG_DIR, "drizzle");

mkdirSync(BLOB_DIR, { recursive: true });

export const sqlClient = createClient({ url: `file:${DB_PATH}` });
export const db = drizzle(sqlClient, { schema });

/** Apply the app's own drizzle migrations, in filename order, once each. */
export async function runMigrations(): Promise<void> {
  await sqlClient.execute(
    "CREATE TABLE IF NOT EXISTS __harness_migrations (name TEXT PRIMARY KEY)",
  );
  const applied = new Set(
    (
      await sqlClient.execute("SELECT name FROM __harness_migrations")
    ).rows.map((r) => String(r.name)),
  );
  const files = readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const file of files) {
    if (applied.has(file)) continue;
    const text = readFileSync(join(MIGRATIONS_DIR, file), "utf8");
    const statements = text
      .split("--> statement-breakpoint")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    for (const stmt of statements) {
      await sqlClient.execute(stmt);
    }
    await sqlClient.execute({
      sql: "INSERT INTO __harness_migrations (name) VALUES (?)",
      args: [file],
    });
  }
}

// ---------- Blob store (file-backed, runtime-compatible layout) ----------

type BlobIndexEntry = {
  key: string;
  contentType: string;
  size: number;
  etag: string;
  visibility: "private" | "public";
  createdAtMs: number;
  updatedAtMs: number;
};

const INDEX_PATH = join(BLOB_DIR, "index.json");

function readIndex(): Record<string, BlobIndexEntry> {
  if (!existsSync(INDEX_PATH)) return {};
  try {
    return JSON.parse(readFileSync(INDEX_PATH, "utf8"));
  } catch {
    return {};
  }
}

function writeIndex(index: Record<string, BlobIndexEntry>): void {
  writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2));
}

function objectPath(etag: string): string {
  return join(BLOB_DIR, "objects", etag.slice(0, 2), etag);
}

async function toBytes(
  data: string | ArrayBuffer | ArrayBufferView | Blob,
): Promise<Uint8Array> {
  if (typeof data === "string") return new TextEncoder().encode(data);
  if (data instanceof Blob) return new Uint8Array(await data.arrayBuffer());
  if (data instanceof ArrayBuffer) return new Uint8Array(data);
  return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
}

export const blobs = {
  async put(
    key: string,
    data: string | ArrayBuffer | ArrayBufferView | Blob,
    options?: { contentType?: string; public?: boolean },
  ): Promise<void> {
    const bytes = await toBytes(data);
    const etag = createHash("sha256").update(bytes).digest("hex");
    const path = objectPath(etag);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, bytes);
    const index = readIndex();
    const now = Date.now();
    index[key] = {
      key,
      contentType:
        options?.contentType ??
        (data instanceof Blob && data.type ? data.type : "application/octet-stream"),
      size: bytes.length,
      etag,
      visibility: options?.public ? "public" : "private",
      createdAtMs: index[key]?.createdAtMs ?? now,
      updatedAtMs: now,
    };
    writeIndex(index);
  },
  async getUrl(key: string): Promise<string> {
    return `./blobs/${key.split("/").map(encodeURIComponent).join("/")}`;
  },
  async delete(key: string): Promise<void> {
    const index = readIndex();
    delete index[key];
    writeIndex(index);
  },
  async head(key: string) {
    const entry = readIndex()[key];
    if (!entry) return null;
    return {
      key: entry.key,
      contentType: entry.contentType,
      size: entry.size,
      sizeBytes: entry.size,
      etag: entry.etag,
      visibility: entry.visibility,
      createdAtMs: entry.createdAtMs,
      updatedAtMs: entry.updatedAtMs,
      public: entry.visibility === "public",
    };
  },
  async list(prefix?: string) {
    const all = Object.values(readIndex());
    const filtered = prefix ? all.filter((e) => e.key.startsWith(prefix)) : all;
    return filtered.map((entry) => ({
      key: entry.key,
      contentType: entry.contentType,
      size: entry.size,
      sizeBytes: entry.size,
      etag: entry.etag,
      visibility: entry.visibility,
      createdAtMs: entry.createdAtMs,
      updatedAtMs: entry.updatedAtMs,
      public: entry.visibility === "public",
    }));
  },
  /** Serve bytes for the /blobs/<key> route. */
  read(key: string): { bytes: Uint8Array; contentType: string } | null {
    const entry = readIndex()[key];
    if (!entry) return null;
    const path = objectPath(entry.etag);
    if (!existsSync(path)) return null;
    return { bytes: readFileSync(path), contentType: entry.contentType };
  },
};

// ---------- ctx ----------

function unavailableService(name: string) {
  return new Proxy(
    {},
    {
      get(_target, prop) {
        if (prop === "then" || typeof prop === "symbol") return undefined;
        return async () => {
          throw new Error(
            `${name} isn't available in this standalone pitch copy of Results Driven.`,
          );
        };
      },
    },
  );
}

export function makeCtx() {
  return {
    slug: "elev8tion-closing-reports",
    invocationId: crypto.randomUUID(),
    spaceDir: PKG_DIR,
    db: () => db,
    blobs,
    viewer: undefined,
    savedProductLists: undefined,
    emit: () => {},
    invalidateQueries: () => {},
    executePrivileged: async () => {
      throw new Error(
        "Privileged operations aren't available in this standalone pitch copy of Results Driven.",
      );
    },
    agent: unavailableService("The Claude agent"),
    inference: unavailableService("Inference"),
    tool: unavailableService("Managed tools"),
  };
}

// ---------- Action dispatch (mirrors the platform worker) ----------

// @ts-expect-error -- the built bundle has no type declarations
import { Actions } from "./actions.js";

export class ActionHttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function callAction(
  name: string,
  args: unknown,
): Promise<unknown> {
  const def = (Actions as Record<string, any>)[name];
  if (!def || typeof def.handler !== "function") {
    throw new ActionHttpError(404, `unknown action: ${name}`);
  }
  let parsed: unknown;
  try {
    parsed = def.request.parse(args ?? {});
  } catch (err) {
    throw new ActionHttpError(400, `invalid args: ${(err as Error).message}`);
  }
  const result = await def.handler(makeCtx(), parsed);
  try {
    return def.response.parse(result);
  } catch (err) {
    throw new ActionHttpError(
      500,
      `response validation failed: ${(err as Error).message}`,
    );
  }
}

export function actionNames(): string[] {
  return Object.keys(Actions as Record<string, unknown>);
}
