import express from "express";
import { z } from "zod";
import {
  getAllExercises,
  getExerciseById,
  createExercise,
  updateExercise,
  deleteExercise
} from "../operations/exerciseOperations.js";
import { getExerciseDetailById } from "../operations/exerciseOperations.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = express.Router();

const ExerciseSchema = z.object({
  name: z.string().min(2),
  category: z.string().min(2),
  equipment: z.string().min(2),
  is_active: z.boolean().optional().default(true)
});

router.get("/", (req, res) => {
  res.json(getAllExercises());
});

router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const exercise = getExerciseById(id);
  if (!exercise) return res.status(404).json({ message: "Not found" });
  res.json(exercise);
});

router.post("/", requireAuth, (req, res) => {
  const parsed = ExerciseSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error);

  try {
    const created = createExercise(parsed.data);
    res.status(201).json(created);
  } catch (e) {
    res.status(400).json({ message: String(e.message || e) });
  }
});

router.put("/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const parsed = ExerciseSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error);

  const existing = getExerciseById(id);
  if (!existing) return res.status(404).json({ message: "Not found" });

  try {
    res.json(updateExercise(id, parsed.data));
  } catch (e) {
    res.status(400).json({ message: String(e.message || e) });
  }
});

router.delete("/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  deleteExercise(id);
  res.status(204).send();
});

router.get("/:id/detail", (req, res) => {
  const id = Number(req.params.id);
  const detail = getExerciseDetailById(id);
  if (!detail) return res.status(404).json({ message: "Not found" });
  res.json(detail);
});

export default router;
