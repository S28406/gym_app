import fs from "node:fs";
import Database from "better-sqlite3";
import { DB_PATH } from "./dbConfig.js";
import crypto from "node:crypto";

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
function hashPassword(password, saltHex = null) {
  const salt = saltHex ? Buffer.from(saltHex, "hex") : crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  return { saltHex: salt.toString("hex"), hashHex: hash.toString("hex") };
}

function ensureDemoUser() {
  const cols = db.prepare("PRAGMA table_info(users)").all().map(c => c.name);

  if (!cols.includes("password_hash")) {
    db.exec(`ALTER TABLE users ADD COLUMN password_hash TEXT;`);
  }
  if (!cols.includes("password_salt")) {
    db.exec(`ALTER TABLE users ADD COLUMN password_salt TEXT;`);
  }

  const demo = db.prepare("SELECT * FROM users WHERE id = 1").get();
  if (!demo) {
    const { saltHex, hashHex } = hashPassword("demo1234");
    db.prepare(
      `INSERT INTO users (id, username, password_hash, password_salt)
       VALUES (1, 'demo', ?, ?)`
    ).run(hashHex, saltHex);
  } else {
    if (!demo.password_hash || !demo.password_salt) {
      const { saltHex, hashHex } = hashPassword("demo1234");
      db.prepare(
        `UPDATE users SET password_hash = ?, password_salt = ? WHERE id = 1`
      ).run(hashHex, saltHex);
    }
  }
}

ensureDemoUser();
export default db;
