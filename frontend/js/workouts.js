const API = "/api";

const workoutList = document.getElementById("workoutList");
const workoutDetail = document.getElementById("workoutDetail");

const createWorkoutForm = document.getElementById("createWorkoutForm");
const addEntryForm = document.getElementById("addEntryForm");

const exerciseSelect = document.getElementById("exercise_id");

let selectedWorkoutId = null;

async function apiGet(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return res.json();
}

async function apiSend(url, method, body) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return res.status === 204 ? null : res.json();
}

async function loadExercisesIntoSelect() {
  const exercises = await apiGet(`${API}/exercises`);
  exerciseSelect.innerHTML = exercises
    .filter(e => e.is_active === 1 || e.is_active === true)
    .map(e => `<option value="${e.id}">${e.name} (${e.category})</option>`)
    .join("");
}

async function loadWorkouts() {
  const workouts = await apiGet(`${API}/workouts`);
  workoutList.innerHTML = workouts.map(w => `
    <li>
      <strong>${w.title}</strong> — ${w.workout_date}
      <button data-id="${w.id}">Open</button>
      <button data-del="${w.id}">Delete</button>
    </li>
  `).join("");
}

async function loadWorkoutDetail(id) {
  selectedWorkoutId = id;
  const w = await apiGet(`${API}/workouts/${id}`);

  const entriesHtml = (w.entries?.length ? w.entries : []).map(e => `
    <li>
      #${e.id} — <strong>${e.exercise_name}</strong>
      | ${e.sets}x${e.reps} @ ${e.weight}kg
      | rest ${e.rest_seconds}s
      <button data-entry-del="${e.id}">Delete</button>
    </li>
  `).join("");

  workoutDetail.innerHTML = `
    <div>
      <h3>${w.title} (${w.workout_date})</h3>
      <p><em>${w.notes ?? ""}</em></p>
      <h4>Entries</h4>
      <ul>${entriesHtml || "<li>No entries yet.</li>"}</ul>
    </div>
  `;
}

workoutList.addEventListener("click", async (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  if (btn.dataset.id) {
    await loadWorkoutDetail(Number(btn.dataset.id));
  }

  if (btn.dataset.del) {
    await apiSend(`${API}/workouts/${Number(btn.dataset.del)}`, "DELETE");
    workoutDetail.textContent = "Click a workout.";
    selectedWorkoutId = null;
    await loadWorkouts();
  }
});

workoutDetail.addEventListener("click", async (e) => {
  const btn = e.target.closest("button");
  if (!btn?.dataset.entryDel) return;

  await apiSend(`${API}/workout-entries/${Number(btn.dataset.entryDel)}`, "DELETE");

  if (selectedWorkoutId) await loadWorkoutDetail(selectedWorkoutId);
});

createWorkoutForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const body = {
    user_id: 1,
    title: document.getElementById("title").value.trim(),
    workout_date: document.getElementById("workout_date").value,
    notes: document.getElementById("notes").value.trim() || null,
  };

  await apiSend(`${API}/workouts`, "POST", body);
  createWorkoutForm.reset();
  await loadWorkouts();
});

addEntryForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!selectedWorkoutId) {
    alert("Open a workout first.");
    return;
  }

  const body = {
    workout_id: selectedWorkoutId,
    exercise_id: Number(exerciseSelect.value),
    sets: Number(document.getElementById("sets").value),
    reps: Number(document.getElementById("reps").value),
    weight: Number(document.getElementById("weight").value),
    rest_seconds: Number(document.getElementById("rest_seconds").value || 90),
    order_index: Number(document.getElementById("order_index").value || 0),
  };

  await apiSend(`${API}/workout-entries`, "POST", body);

  await loadWorkoutDetail(selectedWorkoutId);
});

(async function init() {
  try {
    await loadExercisesIntoSelect();
    await loadWorkouts();
    workoutDetail.textContent = "No workout selected.";
  } catch (err) {
    console.error(err);
    workoutDetail.innerHTML = `<pre style="color:red">${String(err)}</pre>`;
  }
})();
