import db from "../db/database.js";

export function getAllWorkouts() {
  return db.prepare(
    `SELECT id, title, workout_date
     FROM workouts
     ORDER BY workout_date DESC, id DESC`
  ).all();
}

export function getWorkoutById(id) {
  return db.prepare(`SELECT * FROM workouts WHERE id = ?`).get(id);
}

export function getWorkoutDetailById(id) {
  const workout = getWorkoutById(id);
  if (!workout) return null;

  const entries = db.prepare(
    `SELECT
       we.id, we.workout_id, we.exercise_id,
       we.sets, we.reps, we.weight, we.rest_seconds, we.order_index,
       e.name AS exercise_name,
       e.category AS exercise_category,
       e.equipment AS exercise_equipment
     FROM workout_entries we
     JOIN exercises e ON e.id = we.exercise_id
     WHERE we.workout_id = ?
     ORDER BY we.order_index ASC, we.id ASC`
  ).all(id);

  return { ...workout, entries };
}

export function createWorkout({ user_id, title, workout_date, notes }) {
  const info = db.prepare(
    `INSERT INTO workouts (user_id, title, workout_date, notes)
     VALUES (?, ?, ?, ?)`
  ).run(user_id, title, workout_date, notes ?? null);

  return getWorkoutById(info.lastInsertRowid);
}

export function updateWorkout(id, { user_id, title, workout_date, notes }) {
  db.prepare(
    `UPDATE workouts
     SET user_id = ?, title = ?, workout_date = ?, notes = ?
     WHERE id = ?`
  ).run(user_id, title, workout_date, notes ?? null, id);

  return getWorkoutById(id);
}

export function deleteWorkout(id) {
  return db.prepare(`DELETE FROM workouts WHERE id = ?`).run(id);
}
