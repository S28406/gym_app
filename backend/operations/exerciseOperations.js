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
