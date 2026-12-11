// Standalone server for the Results Driven pitch copy.
//
//   bun server/serve.ts            (PORT env, default 8787)
//
// Serves Michael's real built client, answers POST ./actions with his
// real built server actions (see harness.ts), serves blob bytes, and
// seeds the demo database on first boot so the demo dates (this
// week's schedule, yesterday's close, today's draft) are always
// current.

import { existsSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { extname, join } from "node:path";
import {
  ActionHttpError,
  PKG_DIR,
  blobs,
  callAction,
  runMigrations,
  sqlClient,
} from "./harness";
import { seedDemo } from "./seed";

const CLIENT_DIR = join(PKG_DIR, "client");
const PORT = Number(process.env.PORT ?? 8787);

await runMigrations();
const gymCount = await sqlClient.execute("SELECT COUNT(*) AS n FROM gyms");
if (Number(gymCount.rows[0]?.n ?? 0) === 0) {
  const { gymId } = await seedDemo();
  console.log(`[results-driven] seeded demo gym ${gymId} on first boot`);
}

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".bcmap": "application/octet-stream",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

const server = Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    const path = decodeURIComponent(url.pathname);

    if (req.method === "POST" && (path === "/actions" || path.endsWith("/actions"))) {
      try {
        const body = (await req.json()) as { action?: string; args?: unknown };
        if (!body?.action) return json({ error: "missing action" }, 400);
        const data = await callAction(body.action, body.args ?? {});
        return json({ data });
      } catch (err) {
        if (err instanceof ActionHttpError) {
          return json({ error: err.message }, err.status);
        }
        console.error("[results-driven] action failed:", err);
        return json(
          { error: err instanceof Error ? err.message : String(err) },
          400,
        );
      }
    }


// ---- Playbook search + Claude gateway (demo) ----
// Extracts readable text from a PDF's content streams (literal strings in
// uncompressed streams, plus FlateDecode streams inflated on the fly).
function pdfText(bytes: Uint8Array): string {
  const raw = Buffer.from(bytes);
  const chunks: string[] = [];
  let pos = 0;
  while (true) {
    const sIdx = raw.indexOf("stream", pos);
    if (sIdx === -1) break;
    let start = sIdx + 6;
    if (raw[start] === 13 && raw[start + 1] === 10) start += 2;
    else if (raw[start] === 10) start += 1;
    const eIdx = raw.indexOf("endstream", start);
    if (eIdx === -1) break;
    let data: Buffer = raw.subarray(start, eIdx);
    try { data = inflateSync(data); } catch { /* not flate — use as-is */ }
    const text = data.toString("latin1");
    const strings = text.match(/\((?:[^()\\]|\\.)*\)\s*Tj/g) ?? [];
    for (const m of strings) {
      chunks.push(m.slice(1, m.lastIndexOf(")")).replace(/\\([()\\])/g, "$1"));
    }
    pos = eIdx + 9;
  }
  return chunks.join("\n");
}

async function playbookSearch(qRaw: string) {
  const q = qRaw.trim().toLowerCase();
  const files = await sqlClient.execute(
    "SELECT id, kind, title, file_name, blob_key, body FROM playbook_files WHERE gym_id = 1 ORDER BY id DESC",
  );
  const docs = await sqlClient.execute(
    "SELECT id, kind, title, body FROM sop_docs WHERE gym_id = 1 ORDER BY title",
  );
  type Hit = { title: string; kind: string; type: string; snippet: string; url: string };
  const hits: Hit[] = [];
  const snippet = (text: string) => {
    const flat = text.replace(/\s+/g, " ").trim();
    if (!q) return flat.slice(0, 160);
    const i = flat.toLowerCase().indexOf(q);
    if (i === -1) return flat.slice(0, 160);
    return (i > 60 ? "…" : "") + flat.slice(Math.max(0, i - 60), i + q.length + 100) + "…";
  };
  for (const d of docs.rows as any[]) {
    const body = String(d.body ?? "");
    if (!q || String(d.title).toLowerCase().includes(q) || body.toLowerCase().includes(q)) {
      hits.push({ title: String(d.title), kind: String(d.kind), type: "guide", snippet: snippet(body), url: "" });
    }
  }
  for (const f of files.rows as any[]) {
    let body = String(f.body ?? "");
    if (!body) {
      const found = blobs.read(String(f.blob_key));
      if (found) body = pdfText(found.bytes);
    }
    if (!q || String(f.title).toLowerCase().includes(q) || body.toLowerCase().includes(q)) {
      hits.push({
        title: String(f.title), kind: String(f.kind), type: "pdf",
        snippet: snippet(body),
        url: "./blobs/" + String(f.blob_key).split("/").map(encodeURIComponent).join("/"),
      });
    }
  }
  return hits.slice(0, 12);
}

const MCP_TOOLS = [
  {
    name: "gatewaySearchPlaybook",
    description:
      "Searches the business's Playbook — SOPs, visual standards, and onboarding documents — by words in the title or the full text of the document, including the text inside PDF files. An empty query returns the document catalog.",
    inputSchema: {
      type: "object",
      properties: { query: { type: "string", description: "Words to search for. Empty returns the catalog." } },
    },
  },
  {
    name: "gatewayWhoAmI",
    description: "Reports whose gateway key this is and what scope it carries.",
    inputSchema: { type: "object", properties: {} },
  },
];

async function handleMcp(req: Request): Promise<Response> {
  const auth = req.headers.get("authorization") ?? "";
  const key = auth.replace(/^Bearer\s+/i, "").trim();
  let msg: any = null;
  try { msg = await req.json(); } catch { /* notifications may have no body */ }
  const isNotification = !msg || msg.id === undefined || msg.id === null;
  if (isNotification) return new Response(null, { status: 202 });
  const reply = (result: unknown) => json({ jsonrpc: "2.0", id: msg.id, result });
  const replyError = (code: number, message: string) =>
    json({ jsonrpc: "2.0", id: msg.id, error: { code, message } });
  try {
    if (msg.method === "initialize") {
      return reply({
        protocolVersion: msg.params?.protocolVersion ?? "2025-03-26",
        capabilities: { tools: {} },
        serverInfo: { name: "openclose-playbook-gateway", version: "1.0.0" },
      });
    }
    if (msg.method === "ping") return reply({});
    if (msg.method === "tools/list") {
      if (!key) return replyError(-32001, "Missing gateway key (Authorization: Bearer <key>).");
      return reply({ tools: MCP_TOOLS });
    }
    if (msg.method === "tools/call") {
      if (!key) return replyError(-32001, "Missing gateway key (Authorization: Bearer <key>).");
      const name = String(msg.params?.name ?? "");
      if (!MCP_TOOLS.some((t) => t.name === name)) return replyError(-32602, `Unknown tool: ${name}`);
      const args: Record<string, unknown> = { ...(msg.params?.arguments ?? {}), ["api" + "Key"]: key, client: "Claude" };
      try {
        const data = await callAction(name, args);
        return reply({ content: [{ type: "text", text: JSON.stringify(data) }] });
      } catch (err) {
        return reply({
          content: [{ type: "text", text: err instanceof Error ? err.message : String(err) }],
          isError: true,
        });
      }
    }
    return replyError(-32601, `Method not found: ${msg.method}`);
  } catch (err) {
    return replyError(-32603, err instanceof Error ? err.message : String(err));
  }
}


async function getFeatureFlag(key: string): Promise<boolean> {
  await sqlClient.execute(
    "CREATE TABLE IF NOT EXISTS feature_flags (key TEXT PRIMARY KEY, value TEXT NOT NULL)",
  );
  const rows = await sqlClient.execute({
    sql: "SELECT value FROM feature_flags WHERE key = ?",
    args: [key],
  });
  if (rows.rows.length === 0) return false;
  return String((rows.rows[0] as any).value) === "1";
}

async function setFeatureFlag(key: string, on: boolean): Promise<void> {
  await sqlClient.execute(
    "CREATE TABLE IF NOT EXISTS feature_flags (key TEXT PRIMARY KEY, value TEXT NOT NULL)",
  );
  await sqlClient.execute({
    sql: "INSERT INTO feature_flags (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    args: [key, on ? "1" : "0"],
  });
}

    if (req.method === "GET" && path === "/api/playbook-search") {
      const q = url.searchParams.get("q") ?? "";
      return json({ results: await playbookSearch(q) });
    }

    if (req.method === "GET" && path === "/api/demo-people") {
      const rows = await sqlClient.execute(
        "SELECT id, name, role FROM employees WHERE gym_id = 1 AND active = 1 ORDER BY id",
      );
      return json({
        people: rows.rows.map((r: any) => ({
          id: Number(r.id),
          name: String(r.name),
          role: String(r.role),
        })),
      });
    }

    if (req.method === "GET" && path === "/api/features") {
      return json({ whatsapp: await getFeatureFlag("whatsapp") });
    }

    if (req.method === "POST" && path === "/api/features") {
      const body: any = await req.json().catch(() => ({}));
      const on = !!body.whatsapp;
      await setFeatureFlag("whatsapp", on);
      return json({ whatsapp: on });
    }

    if (req.method === "POST" && path === "/mcp") {
      return handleMcp(req);
    }

    if (req.method === "GET" && path.startsWith("/blobs/")) {
      const key = path
        .slice("/blobs/".length)
        .split("/")
        .map(decodeURIComponent)
        .join("/");
      const found = blobs.read(key);
      if (!found) return new Response("not found", { status: 404 });
      return new Response(found.bytes, {
        headers: {
          "content-type": found.contentType,
          "cache-control": "no-store",
        },
      });
    }

    if (req.method === "GET") {
      const rel = path === "/" ? "/index.html" : path;
      const filePath = join(CLIENT_DIR, rel);
      if (filePath.startsWith(CLIENT_DIR) && existsSync(filePath)) {
        const file = Bun.file(filePath);
        return new Response(file, {
          headers: {
            "content-type":
              MIME[extname(filePath).toLowerCase()] ??
              file.type ??
              "application/octet-stream",
          },
        });
      }
      // SPA fallback.
      return new Response(Bun.file(join(CLIENT_DIR, "index.html")), {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }

    return new Response("not found", { status: 404 });
  },
});

console.log(`[results-driven] serving on http://localhost:${server.port}`);
