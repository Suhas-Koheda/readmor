// Additive schema setup only. No application records are modified.
require("@next/env").loadEnvConfig(process.cwd());
const fs = require("node:fs");
async function setup() {
  const { TURSO_DATABASE_URL: url, TURSO_AUTH_TOKEN: token } = process.env;
  if (!url || !token) throw Error("Set both Turso environment variables.");
  const statements = fs
    .readFileSync("db/schema.sqlite.sql", "utf8")
    .replace(/^--.*$/gm, "")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!statements.every((s) => /^CREATE (TABLE|INDEX) IF NOT EXISTS /.test(s)))
    throw Error("Expected only additive schema statements");
  const requests = statements.map((sql) => ({
    type: "execute",
    stmt: { sql },
  }));
  requests.push(
    {
      type: "execute",
      stmt: {
        sql: "SELECT id,topic,kind,author,content,parent,created FROM contributions LIMIT 0",
      },
    },
    { type: "close" },
  );
  const res = await fetch(
    url.replace(/^libsql:/, "https:").replace(/\/$/, "") + "/v2/pipeline",
    {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ requests }),
    },
  );
  const data = await res.json();
  if (
    !res.ok ||
    data.results?.length !== requests.length ||
    data.results.some((r) => r.type !== "ok")
  )
    throw Error("Check Turso access and table definitions");
  console.log("Verified Turso dictionary and contribution schema.");
}
setup().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
