import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../context/useAuth";
import useUserData from "../context/useUserData";
import { useToast } from "../context/useToast";
import { DEMO_ACCOUNT, validateSignUp, validateLogIn } from "../utils/auth";
import "./Auth.css";

const emptyForm = { name: "", email: "", password: "", confirm: "" };

export default function Auth() {
  const { user, signUp, logIn, logInDemo, logOut } = useAuth();
  const { saved } = useUserData();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const rawFrom = location.state?.from;
  const from = rawFrom && rawFrom !== "/login" ? rawFrom : "/dashboard";
  const notice = location.state?.message;

  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isSignUp = mode === "signup";
  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
    if (formError) setFormError("");
  };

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
      if (isSignUp) {
        await signUp(form);
        showToast("Account created — welcome to ScholarHub!");
      } else {
        await logIn(form);
        showToast("Logged in successfully");
      }
      navigate(from, { replace: true });
    } catch (err) {
      setFormError(err.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleDemoLogin = async () => {
    setFormError("");
    setBusy(true);
    try {
      await logInDemo();
      showToast("Signed in with demo student account");
      navigate(from, { replace: true });
    } catch (err) {
      setFormError(err.message || "Could not start demo session.");
    } finally {
      setBusy(false);
    }
  };

  if (user) {
    return (
      <div className="auth-wrap">
        <div className="auth-card">
          <span className="auth-kicker">Student account</span>
          <h1>Signed in as {user.name}</h1>
          <p className="auth-sub">
            Email: <strong>{user.email}</strong> · Currently tracking{" "}
            <strong>{saved.length}</strong> saved scholarship{saved.length === 1 ? "" : "s"}.
          </p>
          <div className="auth-actions">
            <Link to="/dashboard" className="btn">Open my dashboard</Link>
            <Link to="/scholarships" className="btn btn-outline">Browse scholarships</Link>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                logOut();
                showToast("Logged out");
              }}
            >
              Log out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <span className="auth-kicker">ScholarHub account</span>
        <h1>{isSignUp ? "Create your student profile" : "Welcome back"}</h1>
        <p className="auth-sub">
          {isSignUp
            ? "Save scholarships, track document readiness, and organize your application pipeline."
            : "Log in to access your saved scholarships and application progress."}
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
                placeholder="e.g. Ayesha Khan"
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
              placeholder="student@university.edu.pk"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email && <p className="auth-error">{errors.email}</p>}
          </div>

          <div className="auth-field">
            <div className="auth-pw-head">
              <label htmlFor="password">Password</label>
              <button
                type="button"
                className="link-btn"
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              aria-invalid={Boolean(errors.password)}
            />
            {isSignUp && !errors.password && (
              <p className="auth-hint">At least 8 characters, including a letter and a number.</p>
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

          {formError && <p className="auth-error auth-form-error" role="alert">{formError}</p>}

          <button type="submit" className="btn btn-lg auth-submit" disabled={busy}>
            {busy ? "Please wait..." : isSignUp ? "Create account" : "Log in"}
          </button>

          {!isSignUp && (
            <button
              type="button"
              className="btn btn-outline auth-demo-btn"
              disabled={busy}
              onClick={handleDemoLogin}
            >
              Try demo student account ({DEMO_ACCOUNT.email})
            </button>
          )}
        </form>

        <p className="auth-switch">
          {isSignUp ? "Already have an account? " : "New to ScholarHub? "}
          <button type="button" className="link-btn" onClick={() => switchMode(isSignUp ? "login" : "signup")}>
            {isSignUp ? "Log in" : "Create an account"}
          </button>
        </p>
        <p className="auth-note">
          Your account is stored locally in this browser. As this is a student project, please avoid reusing a sensitive real password.
        </p>
      </div>
    </div>
  );
}
