-- INSERT OR IGNORE INTO users (id, username) VALUES (1, 'demo');

INSERT OR IGNORE INTO exercises (id, name, category, equipment, is_active) VALUES
(1, 'Bench Press', 'push', 'barbell', 1),
(2, 'Pull-up', 'pull', 'bodyweight', 1),
(3, 'Squat', 'legs', 'barbell', 1);

INSERT OR IGNORE INTO workouts (id, user_id, title, workout_date, notes) VALUES
(1, 1, 'Push Day', '2026-01-06', 'Felt good');

INSERT OR IGNORE INTO workout_entries (id, workout_id, exercise_id, sets, reps, weight, rest_seconds, order_index) VALUES
(1, 1, 1, 4, 8, 70.0, 120, 0);
