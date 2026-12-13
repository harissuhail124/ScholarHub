import { AuthContext } from "./AuthContext";
import useLocalStorage from "../hooks/useLocalStorage";

// Accounts live in this browser only (localStorage), as in the project proposal.
// This is a front-end demo: a real site would check passwords on a server.
async function hashPassword(password, email) {
  const text = `${email}:${password}`;
  if (globalThis.crypto?.subtle) {
    const bytes = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  // Fallback for plain http pages, where crypto.subtle is not available
  let h = 5381;
  for (const ch of text) h = (h * 33) ^ ch.charCodeAt(0);
  return String(h >>> 0);
}

const clean = (email) => email.trim().toLowerCase();

export default function AuthProvider({ children }) {
  const [users, setUsers] = useLocalStorage("sh_users", []);
  const [session, setSession] = useLocalStorage("sh_session", null);

  const user = users.find((u) => u.email === session) ?? null;

  async function signup({ name, email, password }) {
    const e = clean(email);
    if (users.some((u) => u.email === e)) {
      return { ok: false, error: "An account with this email already exists. Try logging in." };
    }
    const passwordHash = await hashPassword(password, e);
    setUsers([...users, { name: name.trim(), email: e, passwordHash }]);
    setSession(e);
    return { ok: true };
  }

  async function login({ email, password }) {
    const e = clean(email);
    const found = users.find((u) => u.email === e);
    const passwordHash = await hashPassword(password, e);
    if (!found || found.passwordHash !== passwordHash) {
      return { ok: false, error: "Email or password is not correct." };
    }
    setSession(e);
    return { ok: true };
  }

  function logout() {
    setSession(null);
  }

  return (
    <AuthContext.Provider value={{ user, signup, login, logout }}>{children}</AuthContext.Provider>
  );
}
