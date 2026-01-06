import fs from "node:fs";
import Database from "better-sqlite3";
import { DB_PATH } from "./dbConfig.js";

function readSql(path) {
  return fs.readFileSync(new URL(path, import.meta.url), "utf8");
}

export const db = new Database(DB_PATH);
db.pragma("foreign_keys = ON");

db.exec(readSql("./schema.sql"));

const row = db.prepare("SELECT COUNT(*) as cnt FROM exercises").get();
if (row.cnt === 0) {
  db.exec(readSql("./seed.sql"));
}

export default db;
