import { Link } from "react-router-dom";
import usePageTitle from "../hooks/usePageTitle";

export default function NotFound() {
  usePageTitle("Page not found");
  return (
    <div className="empty">
      <h1>We can't find that page</h1>
      <p>The link may be old, or the scholarship may have been removed.</p>
      <Link to="/scholarships" className="btn">Browse scholarships</Link>
    </div>
  );
}
