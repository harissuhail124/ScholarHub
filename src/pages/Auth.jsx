import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../context/useAuth";
import { validateSignUp, validateLogIn } from "../utils/auth";
import "./Auth.css";

const emptyForm = { name: "", email: "", password: "", confirm: "" };

export default function Auth() {
  const { user, signUp, logIn, logOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Where to go after logging in, and an optional message explaining why
  const from = location.state?.from ?? "/dashboard";
  const notice = location.state?.message;

  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isSignUp = mode === "signup";

  const update = (key, value) => setForm({ ...form, [key]: value });

  const switchMode = (next) => {
    setMode(next);
    setForm(emptyForm);
    setErrors({});
    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const found = isSignUp ? validateSignUp(form) : validateLogIn(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    try {
      if (isSignUp) await signUp(form);
      else await logIn(form);
      navigate(from, { replace: true });
    } catch (err) {
      setFormError(err.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (user) {
    return (
      <div className="auth-card">
        <h1>You are logged in</h1>
        <p className="auth-sub">Signed in as <strong>{user.name}</strong> ({user.email}).</p>
        <div className="auth-actions">
          <Link to="/dashboard" className="btn">Go to my dashboard</Link>
          <button type="button" className="btn ghost" onClick={logOut}>Log out</button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-card">
      <h1>{isSignUp ? "Create your account" : "Welcome back"}</h1>
      <p className="auth-sub">
        {isSignUp
          ? "Save scholarships, track your applications and see your dashboard."
          : "Log in to see your saved scholarships and application progress."}
      </p>

      {notice && <p className="auth-notice" role="status">{notice}</p>}

      <div className="auth-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={!isSignUp}
          className={!isSignUp ? "active" : ""}
          onClick={() => switchMode("login")}
        >
          Log in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isSignUp}
          className={isSignUp ? "active" : ""}
          onClick={() => switchMode("signup")}
        >
          Sign up
        </button>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {isSignUp && (
          <div className="auth-field">
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name && <p className="auth-error">{errors.name}</p>}
          </div>
        )}

        <div className="auth-field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <p className="auth-error">{errors.email}</p>}
        </div>

        <div className="auth-field">
          <label htmlFor="password">Password</label>
          <div className="pw-wrap">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              aria-invalid={Boolean(errors.password)}
            />
            <button
              type="button"
              className="pw-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {isSignUp && !errors.password && (
            <p className="auth-hint">At least 8 characters, with a letter and a number.</p>
          )}
          {errors.password && <p className="auth-error">{errors.password}</p>}
        </div>

        {isSignUp && (
          <div className="auth-field">
            <label htmlFor="confirm">Confirm password</label>
            <input
              id="confirm"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={form.confirm}
              onChange={(e) => update("confirm", e.target.value)}
              aria-invalid={Boolean(errors.confirm)}
            />
            {errors.confirm && <p className="auth-error">{errors.confirm}</p>}
          </div>
        )}

        {formError && <p className="auth-form-error" role="alert">{formError}</p>}

        <button type="submit" className="btn auth-submit" disabled={busy}>
          {busy ? "Please wait..." : isSignUp ? "Create account" : "Log in"}
        </button>
      </form>

      <p className="auth-switch">
        {isSignUp ? "Already have an account?" : "New to ScholarHub?"}{" "}
        <button type="button" className="auth-link" onClick={() => switchMode(isSignUp ? "login" : "signup")}>
          {isSignUp ? "Log in" : "Create an account"}
        </button>
      </p>

      <p className="auth-demo">
        Demo accounts are stored only in this browser. Please do not use a password you use elsewhere.
      </p>
    </div>
  );
}
