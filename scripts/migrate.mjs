import { readFileSync } from "node:fs";
import { Client } from "pg";

const sql = readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8");

const client = new Client({ connectionString: process.env.SUPABASE_DB_URL });

await client.connect();
try {
  await client.query(sql);
  console.log("Schema aplicado com sucesso.");
} finally {
  await client.end();
}
