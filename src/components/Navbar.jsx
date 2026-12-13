import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import useAuth from "../context/useAuth";
import useUserData from "../context/useUserData";
import { useTheme } from "../context/useTheme";
import "./Navbar.css";

const links = [
  { to: "/scholarships", label: "Scholarships" },
  { to: "/eligibility", label: "Am I eligible?" },
  { to: "/calendar", label: "Calendar" },
  { to: "/dashboard", label: "Dashboard" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logOut } = useAuth();
  const { saved } = useUserData();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark" aria-hidden="true">✦</span>
          Scholar<span>Hub</span>
        </Link>

        <div className="nav-mobile-actions">
          <button
            type="button"
            className="theme-btn mobile-only"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            aria-pressed={theme === "dark"}
            onClick={toggleTheme}
          >
            {theme === "dark" ? "☀" : "☾"}
          </button>
          <button
            type="button"
            className="menu-toggle"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? "✕" : "☰"}
          </button>
        </div>

        <nav className={open ? "nav-links open" : "nav-links"} aria-label="Main navigation">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
            >
              {l.label}
              {l.to === "/dashboard" && user && saved.length > 0 && (
                <span className="nav-badge" aria-label={`${saved.length} saved`}>
                  {saved.length}
                </span>
              )}
            </NavLink>
          ))}

          <button
            type="button"
            className="theme-btn desktop-only"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            aria-pressed={theme === "dark"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
            onClick={toggleTheme}
          >
            {theme === "dark" ? "☀ Light" : "☾ Dark"}
          </button>

          {user ? (
            <div className="nav-user">
              <Link
                to="/dashboard"
                className="nav-user-pill"
                onClick={() => setOpen(false)}
                title={user.email}
              >
                <span className="nav-avatar" aria-hidden="true">
                  {user.name?.charAt(0).toUpperCase() || "S"}
                </span>
                <span>{user.name?.split(" ")[0] || "Account"}</span>
              </Link>
              <button
                type="button"
                className="nav-logout"
                onClick={() => {
                  logOut();
                  setOpen(false);
                }}
              >
                Log out
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-accent btn-sm" onClick={() => setOpen(false)}>
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
