import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <Link to="/" className="brand">
            Scholar<span>Hub</span>
          </Link>
          <p>
            A Web Technologies project, BS Computer Science. Built by Haris
            Suhail and Muhammad Umar.
          </p>
        </div>
        <p className="footer-note">
          We check details against official pages, but always confirm the
          deadline and requirements with the provider before you apply.
        </p>
      </div>
    </footer>
  );
}
