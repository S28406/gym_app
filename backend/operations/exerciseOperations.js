import db from "../db/database.js";

export function getAllExercises() {
  return db.prepare("SELECT id, name, category, equipment, is_active FROM exercises ORDER BY id DESC").all();
}

export function getExerciseById(id) {
  return db.prepare("SELECT * FROM exercises WHERE id = ?").get(id);
}

export function createExercise({ name, category, equipment, is_active }) {
  const stmt = db.prepare(`
    INSERT INTO exercises (name, category, equipment, is_active)
    VALUES (?, ?, ?, ?)
  `);
  const info = stmt.run(name, category, equipment, is_active ? 1 : 0);
  return getExerciseById(info.lastInsertRowid);
}

export function updateExercise(id, { name, category, equipment, is_active }) {
  db.prepare(`
    UPDATE exercises
    SET name = ?, category = ?, equipment = ?, is_active = ?
    WHERE id = ?
  `).run(name, category, equipment, is_active ? 1 : 0, id);

  return getExerciseById(id);
}

export function deleteExercise(id) {
  return db.prepare("DELETE FROM exercises WHERE id = ?").run(id);
}

export function getExerciseDetailById(id) {
  const exercise = getExerciseById(id);
  if (!exercise) return null;

  const usage = db.prepare(`
    SELECT
      we.id AS entry_id,
      we.workout_id,
      w.title AS workout_title,
      w.workout_date,
      w.notes AS workout_notes,
      we.sets, we.reps, we.weight, we.rest_seconds, we.order_index
    FROM workout_entries we
    JOIN workouts w ON w.id = we.workout_id
    WHERE we.exercise_id = ?
    ORDER BY w.workout_date DESC, we.order_index ASC, we.id ASC
  `).all(id);

  return { ...exercise, usage };
}
