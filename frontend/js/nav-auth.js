async function apiGet(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return res.json();
}

async function apiPost(url) {
  const res = await fetch(url, { method: "POST" });
  if (res.status === 204) return null;
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return res.json();
}

(async function initNavAuth() {
  const authStatus = document.getElementById("authStatus");
  const navLogin = document.getElementById("navLogin");
  const navRegister = document.getElementById("navRegister");
  const navLogout = document.getElementById("navLogout");

  if (!authStatus || !navLogin || !navRegister || !navLogout) return;

  try {
    const me = await apiGet("/api/auth/me");
    const user = me.user;

    if (user) {
      authStatus.textContent = `Logged in as ${user.username}`;
      navLogin.style.display = "none";
      navRegister.style.display = "none";
      navLogout.style.display = "inline-block";

      navLogout.addEventListener("click", async () => {
        await apiPost("/api/auth/logout");
        window.location.reload();
      });
    } else {
      authStatus.textContent = "Guest";
      navLogin.style.display = "inline-block";
      navRegister.style.display = "inline-block";
      navLogout.style.display = "none";
    }
  } catch (e) {
    console.error(e);
    authStatus.textContent = "Auth error";
  }
})();
