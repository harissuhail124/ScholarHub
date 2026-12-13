import { Link } from "react-router-dom";
import scholarships from "../data/scholarships.json";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link to="/" className="brand">
            <span className="brand-mark" aria-hidden="true">✦</span>
            Scholar<span>Hub</span>
          </Link>
          <p>
            Keeping {scholarships.length}+ global and Pakistani scholarships, deadlines,
            and eligibility checks in one calm, student-built workspace.
          </p>
        </div>

        <div className="footer-col">
          <h3>Explore</h3>
          <ul>
            <li><Link to="/scholarships">All scholarships</Link></li>
            <li><Link to="/scholarships?field=IT+%26+Computer+Science">IT &amp; Computer Science</Link></li>
            <li><Link to="/scholarships?field=Medical+%26+Health+Sciences">Medical &amp; Health</Link></li>
            <li><Link to="/scholarships?field=Engineering">Engineering</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>Tools</h3>
          <ul>
            <li><Link to="/eligibility">Eligibility checker</Link></li>
            <li><Link to="/calendar">Deadline calendar</Link></li>
            <li><Link to="/dashboard">Student dashboard</Link></li>
            <li><Link to="/login">Account &amp; sync</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3>About the initiative</h3>
          <p className="footer-credits">
            A Web Technologies project (BS Computer Science) built by{" "}
            <strong>Haris Suhail</strong> and <strong>Muhammad Umar</strong>.
          </p>
          <p className="footer-note">
            Always verify final dates and requirements on the official provider page before applying.
          </p>
        </div>
      </div>
    </footer>
  );
}
