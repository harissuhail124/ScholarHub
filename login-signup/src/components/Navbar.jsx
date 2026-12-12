import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import useAuth from "../context/useAuth";
import "./Navbar.css";
import "./NavbarAuth.css";

const links = [
  { to: "/", label: "Scholarships" },
  { to: "/eligibility", label: "Am I eligible?" },
  { to: "/calendar", label: "Calendar" },
  { to: "/dashboard", label: "Dashboard" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logOut } = useAuth();
  const navigate = useNavigate();

  const close = () => setOpen(false);

  const handleLogOut = () => {
    logOut();
    close();
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={close}>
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
            <NavLink key={l.to} to={l.to} end={l.to === "/"} onClick={close}>
              {l.label}
            </NavLink>
          ))}

          {user ? (
            <>
              <span className="nav-user">Hi, {user.name.split(" ")[0]}</span>
              <button type="button" className="btn ghost" onClick={handleLogOut}>
                Log out
              </button>
            </>
          ) : (
            <Link to="/login" className="btn" onClick={close}>
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
