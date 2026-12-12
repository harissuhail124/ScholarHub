// A demo account system that runs entirely in the browser.
// Accounts live in localStorage on this device only. There is no server,
// so this is NOT real security. It exists to show forms, validation and routing.

const USERS_KEY = "sh_users";
const SESSION_KEY = "sh_session";

const enc = new TextEncoder();

const toHex = (buffer) =>
  [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");

const fromHex = (hex) =>
  new Uint8Array(hex.match(/.{1,2}/g).map((byte) => parseInt(byte, 16)));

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

// ---------- Password hashing (Web Crypto, PBKDF2) ----------

function randomSalt() {
  return toHex(crypto.getRandomValues(new Uint8Array(16)));
}

async function hashPassword(password, saltHex) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: fromHex(saltHex), iterations: 100000, hash: "SHA-256" },
    key,
    256
  );
  return toHex(bits);
}

// ---------- Storage helpers ----------

function readUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Only these fields are ever shared with the rest of the app (never the hash)
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email });

export function getSessionUser() {
  try {
    const id = localStorage.getItem(SESSION_KEY);
    const found = id ? readUsers().find((u) => u.id === id) : null;
    return found ? publicUser(found) : null;
  } catch {
    return null;
  }
}

export function setSession(id) {
  try {
    localStorage.setItem(SESSION_KEY, id);
  } catch {
    // ignore: the user just will not stay logged in after a refresh
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

// ---------- Accounts ----------

export async function createAccount({ name, email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const users = readUsers();

  if (users.some((u) => u.email === cleanEmail)) {
    throw new Error("An account with this email already exists. Try logging in.");
  }

  const salt = randomSalt();
  const user = {
    id: crypto.randomUUID(),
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
  const user = readUsers().find((u) => u.email === cleanEmail);

  // The same message for "no such email" and "wrong password"
  const failure = new Error("Incorrect email or password");
  if (!user) throw failure;

  const attempt = await hashPassword(password, user.salt);
  if (attempt !== user.hash) throw failure;

  return publicUser(user);
}
