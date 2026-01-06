import express from "express";
import { z } from "zod";
import crypto from "node:crypto";
import db from "../db/database.js";

const router = express.Router();

function hashPassword(password, saltHex = null) {
  const salt = saltHex ? Buffer.from(saltHex, "hex") : crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  return { saltHex: salt.toString("hex"), hashHex: hash.toString("hex") };
}

function verifyPassword(password, saltHex, expectedHashHex) {
  const { hashHex } = hashPassword(password, saltHex);
  return crypto.timingSafeEqual(
    Buffer.from(hashHex, "hex"),
    Buffer.from(expectedHashHex, "hex")
  );
}

const RegisterSchema = z.object({
  username: z.string().min(3).max(30),
  password: z.string().min(6).max(200),
});

const LoginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

router.get("/me", (req, res) => {
  res.json({ user: req.session.user ?? null });
});

router.post("/register", (req, res) => {
  const parsed = RegisterSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error);

  const { username, password } = parsed.data;
  const { saltHex, hashHex } = hashPassword(password);

  try {
    const info = db.prepare(
      `INSERT INTO users (username, password_hash, password_salt)
       VALUES (?, ?, ?)`
    ).run(username, hashHex, saltHex);

    const user = { id: info.lastInsertRowid, username };
    req.session.user = user;
    res.status(201).json({ user });
  } catch (e) {
    return res.status(400).json({ message: "Username already exists" });
  }
});

router.post("/login", (req, res) => {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error);

  const { username, password } = parsed.data;

  const userRow = db.prepare(
    `SELECT id, username, password_hash, password_salt FROM users WHERE username = ?`
  ).get(username);

  if (!userRow) return res.status(401).json({ message: "Invalid credentials" });

  const ok = verifyPassword(password, userRow.password_salt, userRow.password_hash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  req.session.user = { id: userRow.id, username: userRow.username };
  res.json({ user: req.session.user });
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.status(204).send();
  });
});

export default router;
