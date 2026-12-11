// Seeds the pitch copy's database with the app's OWN demo seed
// (Actions.seedDemoContent — Michael's built-in walkthrough dataset),
// then scrubs it for the pitch:
//
//   * The built-in seed names the real Miami Shores team (it was made
//     for an internal walkthrough). Every real name is replaced with
//     an invented one, consistently, in every text column of every
//     table, so no real staff name or real operational record ships.
//   * The demo gateway key the seed issues is deleted — the Claude
//     gateway is a platform service and cannot run in this copy, and
//     no key material belongs in a pitch package.
//   * The gym is renamed from the seed's internal label to a plain
//     demo-club name.
//
// Dates in the seed are relative to "today" (this week's schedule,
// yesterday's submitted close, today's draft), so seeding at first
// boot keeps the demo current.

import { callAction, makeCtx, runMigrations, sqlClient } from "./harness";
// @ts-expect-error -- the built bundle has no type declarations
import { Actions } from "./actions.js";

const REPLACEMENTS: Array<[string, string]> = [
  ["Samantha Lorenzi", "Dana Whitfield"],
  ["Michael Palacios", "Alex Rivera"],
  ["Cory Smith", "Jordan Blake"],
  ["Samantha", "Dana"],
  ["Michael", "Alex"],
  ["Oreste", "Casey Nguyen"],
  ["Alexa", "Taylor Brooks"],
  ["Rafael", "Jamie Cole"],
  ["Cory", "Jordan"],
  ["David", "Morgan Lee"],
];

const NEEDLES = [
  "Samantha",
  "Lorenzi",
  "Michael",
  "Palacios",
  "Oreste",
  "Cory",
  "Alexa",
  "Rafael",
  "David",
];

async function textColumns(): Promise<Array<{ table: string; column: string }>> {
  const tables = await sqlClient.execute(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '__harness%'",
  );
  const out: Array<{ table: string; column: string }> = [];
  for (const t of tables.rows) {
    const table = String(t.name);
    const cols = await sqlClient.execute(`PRAGMA table_info("${table}")`);
    for (const c of cols.rows) {
      const type = String(c.type ?? "").toUpperCase();
      if (type.includes("TEXT") || type.includes("CHAR") || type.includes("CLOB") || type === "") {
        out.push({ table, column: String(c.name) });
      }
    }
  }
  return out;
}

async function scrubNames(): Promise<void> {
  const cols = await textColumns();
  for (const { table, column } of cols) {
    let expr = `"${column}"`;
    for (const [from, to] of REPLACEMENTS) {
      expr = `replace(${expr}, '${from}', '${to}')`;
    }
    const likes = NEEDLES.map((n) => `"${column}" LIKE '%${n}%'`).join(" OR ");
    await sqlClient.execute(
      `UPDATE "${table}" SET "${column}" = ${expr} WHERE ${likes}`,
    );
  }
  // Closer initials are derived from the real names before the scrub.
  await sqlClient.execute(
    "UPDATE reports SET closer_initials = 'AR' WHERE closer_initials = 'MP'",
  );
  await sqlClient.execute(
    "UPDATE reports SET closer_initials = 'DW' WHERE closer_initials = 'SL'",
  );
}

export async function countRealNameHits(): Promise<number> {
  const cols = await textColumns();
  let hits = 0;
  for (const { table, column } of cols) {
    for (const needle of NEEDLES) {
      const res = await sqlClient.execute(
        `SELECT COUNT(*) AS n FROM "${table}" WHERE "${column}" LIKE '%${needle}%'`,
      );
      hits += Number(res.rows[0]?.n ?? 0);
    }
  }
  return hits;
}

async function finishSeed(gymId: number): Promise<void> {
  await scrubNames();
  // No gateway key material in the pitch copy.
  await sqlClient.execute("DELETE FROM gateway_keys");
  await sqlClient.execute("DELETE FROM gateway_audit_log");
  // Plain demo-club name instead of the seed's internal label.
  await sqlClient.execute({
    sql: "UPDATE gyms SET name = ? WHERE id = ?",
    args: ["Elev8tion Fitness — Demo Club", gymId],
  });
}

export async function seedDemo(): Promise<{ gymId: number }> {
  await runMigrations();
  const existing = await sqlClient.execute("SELECT COUNT(*) AS n FROM gyms");
  if (Number(existing.rows[0]?.n ?? 0) > 0) {
    const gym = await sqlClient.execute("SELECT id FROM gyms LIMIT 1");
    return { gymId: Number(gym.rows[0]?.id ?? 0) };
  }
  const seeded = await Actions.seedDemoContent.handler(makeCtx(), {
    by: "Alex Rivera",
  });
  const gymId: number = seeded.demoGymId;
  await finishSeed(gymId);
  return { gymId };
}

if (import.meta.main) {
  // If the demo gym was already seeded (e.g. an earlier run stopped
  // mid-scrub), finish the scrub instead of reseeding.
  await runMigrations();
  const gymRows = await sqlClient.execute("SELECT id FROM gyms LIMIT 1");
  if (gymRows.rows.length > 0) {
    await finishSeed(Number(gymRows.rows[0].id));
    console.log("finished scrub on existing seed");
  }
  const { gymId } = await seedDemo();
  const counts: Record<string, number> = {};
  for (const [label, sql] of Object.entries({
    employees: "SELECT COUNT(*) AS n FROM employees WHERE gym_id = ?",
    shifts: "SELECT COUNT(*) AS n FROM shifts WHERE gym_id = ?",
    reports: "SELECT COUNT(*) AS n FROM reports WHERE gym_id = ?",
    equipment: "SELECT COUNT(*) AS n FROM equipment WHERE gym_id = ?",
    openIssues:
      "SELECT (SELECT COUNT(*) FROM machine_issues WHERE gym_id = ? AND status = 'open') + (SELECT COUNT(*) FROM facility_issues WHERE gym_id = ? AND status = 'open') AS n",
    restock: "SELECT COUNT(*) AS n FROM restock_alerts WHERE gym_id = ?",
    gatewayKeys: "SELECT COUNT(*) AS n FROM gateway_keys",
  })) {
    const args = sql.includes("facility_issues") ? [gymId, gymId] : sql.includes("gateway") ? [] : [gymId];
    const res = await sqlClient.execute({ sql, args });
    counts[label] = Number(res.rows[0]?.n ?? 0);
  }
  console.log("seeded gym", gymId, counts);
  console.log("real-name hits after scrub:", await countRealNameHits());
  // Touch callAction so the import isn't tree-shaken from the CLI path.
  void callAction;
}
