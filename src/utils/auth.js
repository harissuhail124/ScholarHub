// A demo account system that runs entirely in the browser.
// Accounts live in localStorage on this device (with in-memory fallback if storage is blocked).

const USERS_KEY = "sh_users";
const SESSION_KEY = "sh_session";

const enc = new TextEncoder();
let memoryUsers = [];
let memorySession = null;

const toHex = (buffer) =>
  [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");

const fromHex = (hex) => {
  if (!hex || typeof hex !== "string") return new Uint8Array(0);
  const pairs = hex.match(/.{1,2}/g) || [];
  return new Uint8Array(pairs.map((byte) => parseInt(byte, 16)));
};

function generateId() {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

// ---------- Validation ----------

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function checkEmail(email) {
  if (!email.trim()) return "Enter your email address";
  if (!EMAIL_PATTERN.test(email.trim())) return "Enter a valid email, like name@example.com";
  return "";
}

function checkPassword(password) {
  if (password.length < 8) return "Use at least 8 characters";
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Use at least one letter and one number";
  }
  return "";
}

export function validateSignUp({ name, email, password, confirm }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = "Enter your name (at least 2 letters)";
  const emailError = checkEmail(email);
  if (emailError) errors.email = emailError;
  const passwordError = checkPassword(password);
  if (passwordError) errors.password = passwordError;
  if (confirm !== password) errors.confirm = "The two passwords do not match";
  return errors;
}

export function validateLogIn({ email, password }) {
  const errors = {};
  const emailError = checkEmail(email);
  if (emailError) errors.email = emailError;
  if (!password) errors.password = "Enter your password";
  return errors;
}

// ---------- Password hashing (Web Crypto PBKDF2 with non-HTTPS fallback) ----------

function randomSalt() {
  if (typeof globalThis.crypto?.getRandomValues === "function") {
    return toHex(globalThis.crypto.getRandomValues(new Uint8Array(16)));
  }
  return Array.from({ length: 16 }, () =>
    Math.floor(Math.random() * 256).toString(16).padStart(2, "0")
  ).join("");
}

// Pure-JS deterministic salted hash for non-secure HTTP contexts where crypto.subtle is undefined
function fallbackHash(password, saltHex) {
  const input = `${saltHex}:${password}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let round = 0; round < 64; round++) {
    for (let i = 0; i < input.length; i++) {
      const ch = input.charCodeAt(i);
      h1 ^= ch + round;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= ch ^ (h1 >>> 13);
      h2 = Math.imul(h2, 0x85ebca6b);
    }
  }
  return `fb:${(h1 >>> 0).toString(16).padStart(8, "0")}${(h2 >>> 0).toString(16).padStart(8, "0")}`;
}

async function hashPassword(password, saltHex, forceFallback = false) {
  if (!forceFallback && globalThis.crypto?.subtle) {
    try {
      const key = await globalThis.crypto.subtle.importKey(
        "raw",
        enc.encode(password),
        "PBKDF2",
        false,
        ["deriveBits"]
      );
      const bits = await globalThis.crypto.subtle.deriveBits(
        { name: "PBKDF2", salt: fromHex(saltHex), iterations: 100000, hash: "SHA-256" },
        key,
        256
      );
      return toHex(bits);
    } catch {
      // Fall back cleanly if SubtleCrypto fails in restricted contexts
    }
  }
  return fallbackHash(password, saltHex);
}

// ---------- Storage helpers ----------

function readUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : memoryUsers;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return memoryUsers;
  }
}

function writeUsers(users) {
  memoryUsers = users;
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // keep in-memory fallback if storage quota is full or blocked
  }
}

// Only these fields are ever shared with the rest of the app (never the hash)
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email });

export function getSessionUser() {
  try {
    const id = localStorage.getItem(SESSION_KEY) ?? memorySession;
    const found = id ? readUsers().find((u) => u.id === id) : null;
    return found ? publicUser(found) : null;
  } catch {
    const found = memorySession ? memoryUsers.find((u) => u.id === memorySession) : null;
    return found ? publicUser(found) : null;
  }
}

export function setSession(id) {
  memorySession = id;
  try {
    localStorage.setItem(SESSION_KEY, id);
  } catch {
    // ignore: in-memory session still works for current visit
  }
}

export function clearSession() {
  memorySession = null;
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

// ---------- Accounts ----------

export const DEMO_ACCOUNT = {
  name: "Ayesha Khan (Demo)",
  email: "student@scholarhub.pk",
  password: "Scholar123",
};

export async function createAccount({ name, email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const users = readUsers();

  if (users.some((u) => u.email === cleanEmail)) {
    throw new Error("An account with this email already exists. Try logging in.");
  }

  const salt = randomSalt();
  const user = {
    id: generateId(),
    name: name.trim(),
    email: cleanEmail,
    salt,
    hash: await hashPassword(password, salt),
  };

  writeUsers([...users, user]);
  return publicUser(user);
}

export async function authenticate({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const users = readUsers();
  const user = users.find((u) => u.email === cleanEmail);

  if (!user) {
    if (users.length === 0) {
      throw new Error("No account exists on this browser yet. Switch to Sign up or use the Demo Student login.");
    }
    throw new Error("Incorrect email or password");
  }

  const useFallback = typeof user.hash === "string" && user.hash.startsWith("fb:");
  const attempt = await hashPassword(password, user.salt, useFallback);
  if (attempt !== user.hash) {
    throw new Error("Incorrect email or password");
  }

  return publicUser(user);
}

export async function loginDemoAccount() {
  const users = readUsers();
  const existing = users.find((u) => u.email === DEMO_ACCOUNT.email);
  if (existing) return publicUser(existing);
  return createAccount(DEMO_ACCOUNT);
}
