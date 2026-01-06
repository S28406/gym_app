import express from "express";
import { z } from "zod";
import {
  getAllWorkouts,
  getWorkoutById,
  getWorkoutDetailById,
  createWorkout,
  updateWorkout,
  deleteWorkout
} from "../operations/workoutOperations.js";
import { requireAuth } from "../middleware/requireAuth.js";

console.log("WorkoutRoutes loaded");

const router = express.Router();

// const WorkoutSchema = z.object({
//   user_id: z.number().int().positive(),
//   title: z.string().min(2).max(120),
//   workout_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
//   notes: z.string().max(500).optional().nullable()
// });

const WorkoutSchema = z.object({
  title: z.string().min(2).max(120),
  workout_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  notes: z.string().max(500).optional().nullable()
});

router.get("/", (req, res) => {
  res.json(getAllWorkouts());
});

router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const detail = getWorkoutDetailById(id);
  if (!detail) return res.status(404).json({ message: "Not found" });
  res.json(detail);
});

router.post("/", requireAuth, (req, res) => {
  const parsed = WorkoutSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error);

  try {
    const created = createWorkout(parsed.data);
    res.status(201).json(created);
  } catch (e) {
    res.status(400).json({ message: String(e.message || e) });
  }
});

router.put("/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const parsed = WorkoutSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error);

  const existing = getWorkoutById(id);
  if (!existing) return res.status(404).json({ message: "Not found" });

  try {
    res.json(updateWorkout(id, parsed.data));
  } catch (e) {
    res.status(400).json({ message: String(e.message || e) });
  }
});

router.delete("/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  deleteWorkout(id);
  res.status(204).send();
});

export default router;
