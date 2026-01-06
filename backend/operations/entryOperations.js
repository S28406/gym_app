import db from "../db/database.js";

export function getEntriesForWorkout(workout_id) {
  return db.prepare(
    `SELECT
       we.*,
       e.name AS exercise_name
     FROM workout_entries we
     JOIN exercises e ON e.id = we.exercise_id
     WHERE we.workout_id = ?
     ORDER BY we.order_index ASC, we.id ASC`
  ).all(workout_id);
}

export function getEntryById(id) {
  return db.prepare(`SELECT * FROM workout_entries WHERE id = ?`).get(id);
}

export function createEntry({
  workout_id,
  exercise_id,
  sets,
  reps,
  weight,
  rest_seconds,
  order_index
}) {
  const stmt = db.prepare(
    `INSERT INTO workout_entries
     (workout_id, exercise_id, sets, reps, weight, rest_seconds, order_index)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );

  const info = stmt.run(
    workout_id,
    exercise_id,
    sets,
    reps,
    weight,
    rest_seconds ?? 90,
    order_index ?? 0
  );

  return getEntryById(info.lastInsertRowid);
}

export function updateEntry(id, {
  workout_id,
  exercise_id,
  sets,
  reps,
  weight,
  rest_seconds,
  order_index
}) {
  db.prepare(
    `UPDATE workout_entries
     SET workout_id = ?, exercise_id = ?, sets = ?, reps = ?, weight = ?, rest_seconds = ?, order_index = ?
     WHERE id = ?`
  ).run(
    workout_id,
    exercise_id,
    sets,
    reps,
    weight,
    rest_seconds ?? 90,
    order_index ?? 0,
    id
  );

  return getEntryById(id);
}

export function deleteEntry(id) {
  return db.prepare(`DELETE FROM workout_entries WHERE id = ?`).run(id);
}
