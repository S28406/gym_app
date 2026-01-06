import express from "express";
import cors from "cors";
import exerciseRoutes from "./routes/exerciseRoutes.js";
import workoutRoutes from "./routes/workoutRoutes.js";
import entryRoutes from "./routes/entryRoutes.js";

import "./db/database.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/exercises", exerciseRoutes);
app.use("/api/workouts", workoutRoutes);
app.use("/api/workout-entries", entryRoutes);

app.listen(3000, () => console.log("API running on http://localhost:3000"));
