const API = "/api/auth";

const msg = document.getElementById("msg");

function setMsg(text, isError = false) {
  if (!msg) return;
  msg.textContent = text || "";
  msg.style.color = isError ? "crimson" : "green";
}

async function apiSend(url, method, body) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { message: text }; }

  if (!res.ok) {
    const message = data?.message || `HTTP ${res.status}`;
    throw new Error(message);
  }
  return data;
}

async function handleLogin() {
  const form = document.getElementById("loginForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    setMsg("");

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (username.length < 1 || password.length < 1) {
      setMsg("Enter username and password.", true);
      return;
    }

    try {
      await apiSend(`${API}/login`, "POST", { username, password });
      setMsg("Logged in!");
      window.location.href = "/"; // or /exercises.html
    } catch (err) {
      console.error(err);
      setMsg(err.message || String(err), true);
    }
  });
}

async function handleRegister() {
  const form = document.getElementById("registerForm");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    setMsg("");

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (username.length < 3) {
      setMsg("Username must be at least 3 characters.", true);
      return;
    }
    if (password.length < 6) {
      setMsg("Password must be at least 6 characters.", true);
      return;
    }

    try {
      await apiSend(`${API}/register`, "POST", { username, password });
      setMsg("Registered & logged in!");
      window.location.href = "/";
    } catch (err) {
      console.error(err);
      setMsg(err.message || String(err), true);
    }
  });
}

async function handleLogout() {
  const btn = document.getElementById("logoutBtn");
  if (!btn) return;

  btn.addEventListener("click", async () => {
    try {
      await apiSend(`${API}/logout`, "POST");
      setMsg("Logged out.");
      window.location.href = "/";
    } catch (err) {
      console.error(err);
      setMsg(err.message || String(err), true);
    }
  });
}

handleLogin();
handleRegister();
handleLogout();
