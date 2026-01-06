const API = "/api";

const form = document.getElementById("createForm");
const rows = document.getElementById("rows");
const msg = document.getElementById("msg");

const nameInput = form.querySelector('input[name="name"]');
const categoryInput = form.querySelector('input[name="category"]');
const equipmentInput = form.querySelector('input[name="equipment"]');
const activeInput = form.querySelector('input[name="is_active"]');
const exerciseDetail = document.getElementById("exerciseDetail");


let editingId = null;

function setMsg(text, isError = false) {
  msg.textContent = text || "";
  msg.style.color = isError ? "crimson" : "green";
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

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function isActiveBool(v) {
  return v === 1 || v === true;
}

function rowHtml(e) {
  const activeText = isActiveBool(e.is_active) ? "Yes" : "No";
  return `
    <tr>
      <td>${e.id}</td>
      <td>${escapeHtml(e.name)}</td>
      <td>${escapeHtml(e.category)}</td>
      <td>${escapeHtml(e.equipment)}</td>
      <td>${activeText}</td>
      <td>
        <button data-edit="${e.id}">Edit</button>
        <button data-del="${e.id}">Delete</button>
        <button data-detail="${e.id}">Details</button>
      </td>
    </tr>
  `;
}

function renderExerciseDetail(d) {
  const activeText = (d.is_active === 1 || d.is_active === true) ? "Yes" : "No";

  const usageHtml = (d.usage?.length ? d.usage : []).map(u => `
    <li>
      Workout <strong>${escapeHtml(u.workout_title)}</strong> (${u.workout_date})
      — ${u.sets}x${u.reps} @ ${u.weight}kg, rest ${u.rest_seconds}s
      <small>(entry #${u.entry_id}, order ${u.order_index})</small>
    </li>
  `).join("");

  exerciseDetail.innerHTML = `
    <div>
      <h3>${escapeHtml(d.name)} (ID ${d.id})</h3>
      <p><strong>Category:</strong> ${escapeHtml(d.category)}</p>
      <p><strong>Equipment:</strong> ${escapeHtml(d.equipment)}</p>
      <p><strong>Active:</strong> ${activeText}</p>

      <h4>Used in workouts</h4>
      <ul>${usageHtml || "<li>Not used in any workout yet.</li>"}</ul>
    </div>
  `;
}


function setFormModeCreate() {
  editingId = null;
  form.dataset.mode = "create";

  ensureFormButtons();
  document.getElementById("submitBtn").textContent = "Add";
  document.getElementById("cancelBtn").style.display = "none";

  form.reset();
  activeInput.checked = true;

  setMsg("");
}

function setFormModeEdit(exercise) {
  editingId = exercise.id;
  form.dataset.mode = "edit";

  ensureFormButtons();
  document.getElementById("submitBtn").textContent = `Save (#${exercise.id})`;
  document.getElementById("cancelBtn").style.display = "inline-block";

  nameInput.value = exercise.name ?? "";
  categoryInput.value = exercise.category ?? "";
  equipmentInput.value = exercise.equipment ?? "";
  activeInput.checked = isActiveBool(exercise.is_active);

  setMsg(`Editing exercise #${exercise.id}`);
}

function ensureFormButtons() {
  const submit = form.querySelector('button[type="submit"]');
  if (submit && !submit.id) submit.id = "submitBtn";

  let cancel = document.getElementById("cancelBtn");
  if (!cancel) {
    cancel = document.createElement("button");
    cancel.type = "button";
    cancel.id = "cancelBtn";
    cancel.textContent = "Cancel";
    cancel.style.marginLeft = "8px";
    cancel.addEventListener("click", () => setFormModeCreate());
    submit.insertAdjacentElement("afterend", cancel);
  }
}

async function loadExercises() {
  const list = await apiGet(`${API}/exercises`);
  rows.innerHTML = list.map(rowHtml).join("");
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  setMsg("");

  const name = nameInput.value.trim();
  const category = categoryInput.value.trim();
  const equipment = equipmentInput.value.trim();
  const is_active = !!activeInput.checked;

  if (name.length < 2 || category.length < 2 || equipment.length < 2) {
    setMsg("Please fill all fields (min 2 chars).", true);
    return;
  }

  const payload = { name, category, equipment, is_active };

  try {
    if (editingId) {
      await apiSend(`${API}/exercises/${editingId}`, "PUT", payload);
      setMsg(`Exercise #${editingId} updated!`);
      setFormModeCreate();
    } else {
      await apiSend(`${API}/exercises`, "POST", payload);
      setMsg("Exercise added!");
      form.reset();
      activeInput.checked = true;
    }

    await loadExercises();
  } catch (err) {
    console.error(err);
    setMsg(String(err.message || err), true);
  }
});

rows.addEventListener("click", async (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  if (btn.dataset.del) {
    const id = Number(btn.dataset.del);
    if (!Number.isFinite(id)) return;

    if (!confirm(`Delete exercise #${id}?`)) return;

    try {
      await apiSend(`${API}/exercises/${id}`, "DELETE");
      setMsg("Deleted.");

      if (editingId === id) setFormModeCreate();

      await loadExercises();
    } catch (err) {
      console.error(err);
      setMsg(String(err.message || err), true);
    }
  }

  if (btn.dataset.detail) {
  const id = Number(btn.dataset.detail);
  try {
    const detail = await apiGet(`${API}/exercises/${id}/detail`);
    renderExerciseDetail(detail);
  } catch (err) {
    console.error(err);
    setMsg(String(err.message || err), true);
  }
}


  if (btn.dataset.edit) {
    const id = Number(btn.dataset.edit);
    if (!Number.isFinite(id)) return;

    try {
      const exercise = await apiGet(`${API}/exercises/${id}`);
      setFormModeEdit(exercise);
    } catch (err) {
      console.error(err);
      setMsg(String(err.message || err), true);
    }
  }
});

(async function init() {
  try {
    ensureFormButtons();
    setFormModeCreate();
    await loadExercises();
  } catch (err) {
    console.error(err);
    setMsg(String(err.message || err), true);
  }
})();
