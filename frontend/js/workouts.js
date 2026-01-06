const API = "/api";

const workoutList = document.getElementById("workoutList");
const workoutDetail = document.getElementById("workoutDetail");

const createWorkoutForm = document.getElementById("createWorkoutForm");
const addEntryForm = document.getElementById("addEntryForm");
const exerciseSelect = document.getElementById("exercise_id");

const woPrev = document.getElementById("woPrev");
const woNext = document.getElementById("woNext");
const woPageInfo = document.getElementById("woPageInfo");

let selectedWorkoutId = null;

let woPage = 1;
const woPageSize = 5;

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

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
  if (res.status === 204) return null;
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return res.json();
}

async function loadExercisesIntoSelect() {
  const result = await apiGet(`${API}/exercises?page=1&pageSize=1000`);
  const exercises = result.data ?? [];

  exerciseSelect.innerHTML = exercises
    .filter((e) => e.is_active === 1 || e.is_active === true)
    .map((e) => `<option value="${e.id}">${escapeHtml(e.name)} (${escapeHtml(e.category)})</option>`)
    .join("");
}

function normalizePaged(result) {
  if (Array.isArray(result)) {
    return { data: result, page: 1, totalPages: 1, total: result.length };
  }
  return {
    data: result?.data ?? [],
    page: result?.page ?? 1,
    totalPages: result?.totalPages ?? 1,
    total: result?.total ?? (result?.data?.length ?? 0),
  };
}

async function loadWorkouts() {
  const raw = await apiGet(`${API}/workouts?page=${woPage}&pageSize=${woPageSize}`);
  const result = normalizePaged(raw);
  const workouts = result.data;

  workoutList.innerHTML = workouts.map(w => `
    <li class="list-item">
      <div class="list-main">
        <div class="list-title">${escapeHtml(w.title)}</div>
        <div class="list-meta">${escapeHtml(w.workout_date)}</div>
      </div>
      <div class="list-actions">
        <button data-id="${w.id}">Open</button>
        <button data-del="${w.id}">Delete</button>
      </div>
    </li>
  `).join("");

  woPageInfo.textContent = `Page ${result.page} / ${result.totalPages} (${result.total} total)`;
  woPrev.disabled = result.page <= 1;
  woNext.disabled = result.page >= result.totalPages;
}


async function loadWorkoutDetail(id) {
  selectedWorkoutId = id;
  const w = await apiGet(`${API}/workouts/${id}`);

  const entriesHtml = (w.entries?.length ? w.entries : [])
    .map(
      (e) => `
    <li>
      #${e.id} — <strong>${escapeHtml(e.exercise_name)}</strong>
      | ${e.sets}x${e.reps} @ ${e.weight}kg
      | rest ${e.rest_seconds}s
      <button data-entry-del="${e.id}">Delete</button>
    </li>
  `
    )
    .join("");

  workoutDetail.innerHTML = `
    <div>
      <h3>${escapeHtml(w.title)} (${escapeHtml(w.workout_date)})</h3>
      <p><em>${escapeHtml(w.notes ?? "")}</em></p>
      <h4>Entries</h4>
      <ul>${entriesHtml || "<li>No entries yet.</li>"}</ul>
    </div>
  `;
}

woPrev.addEventListener("click", async () => {
  woPage = Math.max(1, woPage - 1);
  await loadWorkouts();
});

woNext.addEventListener("click", async () => {
  woPage += 1;
  await loadWorkouts();
});

workoutList.addEventListener("click", async (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  if (btn.dataset.id) {
    await loadWorkoutDetail(Number(btn.dataset.id));
    return;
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
