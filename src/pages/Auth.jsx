import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import useAuth from "../context/useAuth";
import usePageTitle from "../hooks/usePageTitle";
import "./Auth.css";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(mode, v) {
  const errors = {};
  if (mode === "signup" && v.name.trim().length < 2) errors.name = "Enter your name";
  if (!EMAIL.test(v.email.trim())) errors.email = "Enter a valid email, like name@example.com";
  if (mode === "signup") {
    if (v.password.length < 8 || !/[a-zA-Z]/.test(v.password) || !/\d/.test(v.password)) {
      errors.password = "Use at least 8 characters, with a letter and a number";
    }
    if (v.confirm !== v.password) errors.confirm = "The passwords do not match";
  } else if (v.password === "") {
    errors.password = "Enter your password";
  }
  return errors;
}

export default function Auth() {
  const [params, setParams] = useSearchParams();
  const mode = params.get("mode") === "signup" ? "signup" : "login";
  usePageTitle(mode === "signup" ? "Create account" : "Log in");

  const { user, login, signup, logout } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => {
    setValues({ ...values, [key]: e.target.value });
    if (errors[key]) setErrors({ ...errors, [key]: undefined });
  };

  function switchMode(next) {
    setParams(next === "signup" ? { mode: "signup" } : {}, { replace: true });
    setErrors({});
    setFormError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate(mode, values);
    setErrors(found);
    setFormError("");
    if (Object.keys(found).length > 0) return;

    setBusy(true);
    const result = mode === "signup" ? await signup(values) : await login(values);
    setBusy(false);
    if (result.ok) navigate("/dashboard");
    else setFormError(result.error);
  }

  if (user) {
    return (
      <div className="auth-card">
        <h1>You're logged in</h1>
        <p className="auth-sub">Signed in as {user.name} ({user.email}).</p>
        <div className="auth-actions">
          <Link to="/dashboard" className="btn">Go to my dashboard</Link>
          <button type="button" className="btn alt" onClick={logout}>Log out</button>
        </div>
      </div>
    );
  }

  const isSignup = mode === "signup";

  return (
    <div className="auth-card">
      <h1>{isSignup ? "Create your account" : "Welcome back"}</h1>
      <p className="auth-sub">
        {isSignup
          ? "Save scholarships, tick off documents and track every application in one place."
          : "Log in to see your saved scholarships and application progress."}
      </p>

      <form onSubmit={handleSubmit} noValidate>
        {isSignup && (
          <div className="auth-field">
            <label htmlFor="name">Full name</label>
            <input id="name" autoComplete="name" value={values.name} onChange={set("name")} aria-invalid={Boolean(errors.name)} />
            {errors.name && <p className="auth-error">{errors.name}</p>}
          </div>
        )}

        <div className="auth-field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" inputMode="email" value={values.email} onChange={set("email")} aria-invalid={Boolean(errors.email)} />
          {errors.email && <p className="auth-error">{errors.email}</p>}
        </div>

        <div className="auth-field">
          <label htmlFor="password">Password</label>
          <div className="auth-password">
            <input
              id="password"
              type={show ? "text" : "password"}
              autoComplete={isSignup ? "new-password" : "current-password"}
              value={values.password}
              onChange={set("password")}
              aria-invalid={Boolean(errors.password)}
            />
            <button type="button" className="auth-show" onClick={() => setShow(!show)} aria-pressed={show}>
              {show ? "Hide" : "Show"}
            </button>
          </div>
          {errors.password && <p className="auth-error">{errors.password}</p>}
        </div>

        {isSignup && (
          <div className="auth-field">
            <label htmlFor="confirm">Confirm password</label>
            <input id="confirm" type={show ? "text" : "password"} autoComplete="new-password" value={values.confirm} onChange={set("confirm")} aria-invalid={Boolean(errors.confirm)} />
            {errors.confirm && <p className="auth-error">{errors.confirm}</p>}
          </div>
        )}

        {formError && <p className="auth-error auth-form-error" role="alert">{formError}</p>}

        <button type="submit" className="btn btn-lg auth-submit" disabled={busy}>
          {busy ? "Please wait..." : isSignup ? "Create account" : "Log in"}
        </button>
      </form>

      <p className="auth-switch">
        {isSignup ? "Already have an account? " : "New to ScholarHub? "}
        <button type="button" className="link-btn" onClick={() => switchMode(isSignup ? "login" : "signup")}>
          {isSignup ? "Log in" : "Create an account"}
        </button>
      </p>
      <p className="auth-note">
        Your account is saved in this browser only. This is a student project, so please do not reuse a real password.
      </p>
    </div>
  );
}
