import express from "express";
import cors from "cors";
import path from "node:path";
import exerciseRoutes from "./routes/exerciseRoutes.js";
import workoutRoutes from "./routes/workoutRoutes.js";
import entryRoutes from "./routes/entryRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import session from "express-session";

import "./db/database.js";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.static(path.resolve(__dirname, "../frontend")));
app.use(express.static(path.resolve("../frontend")));
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || "dev-secret-change-me",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax"
  }
}));

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/exercises", exerciseRoutes);
app.use("/api/workouts", workoutRoutes);
app.use("/api/workout-entries", entryRoutes);


app.listen(3000, () => console.log("API running on http://localhost:3000"));
