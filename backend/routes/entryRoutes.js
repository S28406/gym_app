import express from "express";
import { z } from "zod";
import {
  getEntriesForWorkout,
  getEntryById,
  createEntry,
  updateEntry,
  deleteEntry
} from "../operations/entryOperations.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = express.Router();

const EntrySchema = z.object({
  workout_id: z.number().int().positive(),
  exercise_id: z.number().int().positive(),
  sets: z.number().int().min(1).max(50),
  reps: z.number().int().min(1).max(200),
  weight: z.number().min(0).max(500),
  rest_seconds: z.number().int().min(0).max(3600).optional(),
  order_index: z.number().int().min(0).max(999).optional()
});

router.get("/", (req, res) => {
  const workout_id = Number(req.query.workout_id);
  if (!workout_id) return res.status(400).json({ message: "workout_id query param required" });
  res.json(getEntriesForWorkout(workout_id));
});

router.post("/", requireAuth, (req, res) => {
  const parsed = EntrySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error);

  try {
    const created = createEntry(parsed.data);
    res.status(201).json(created);
  } catch (e) {
    res.status(400).json({ message: String(e.message || e) });
  }
});

router.put("/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const parsed = EntrySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error);

  const existing = getEntryById(id);
  if (!existing) return res.status(404).json({ message: "Not found" });

  try {
    res.json(updateEntry(id, parsed.data));
  } catch (e) {
    res.status(400).json({ message: String(e.message || e) });
  }
});

router.delete("/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  deleteEntry(id);
  res.status(204).send();
});

export default router;
