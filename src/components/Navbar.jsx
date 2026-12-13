import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import useAuth from "../context/useAuth";
import "./Navbar.css";

const links = [
  { to: "/scholarships", label: "Scholarships" },
  { to: "/eligibility", label: "Am I eligible?" },
  { to: "/calendar", label: "Calendar" },
  { to: "/dashboard", label: "Dashboard" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          Scholar<span>Hub</span>
        </Link>

        <button
          className="menu-toggle"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "✕" : "☰"}
        </button>

        <nav className={open ? "nav-links open" : "nav-links"}>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </NavLink>
          ))}
          {user ? (
            <>
              <span className="nav-user">Hi, {user.name.split(" ")[0]}</span>
              <button
                type="button"
                className="nav-logout"
                onClick={() => {
                  logout();
                  setOpen(false);
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-accent" onClick={() => setOpen(false)}>
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
