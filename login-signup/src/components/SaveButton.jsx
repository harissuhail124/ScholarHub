import { useLocation, useNavigate } from "react-router-dom";
import useUserData from "../context/useUserData";
import useAuth from "../context/useAuth";
import "./SaveButton.css";

export default function SaveButton({ id }) {
  const { isSaved, toggleSave } = useUserData();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const saved = user ? isSaved(id) : false;

  const handleClick = () => {
    if (!user) {
      // Guests must log in first, then come back to this page
      navigate("/login", {
        state: { from: location.pathname, message: "Log in to save scholarships" },
      });
      return;
    }
    toggleSave(id);
  };

  return (
    <button
      type="button"
      className={saved ? "save-btn on" : "save-btn"}
      aria-pressed={saved}
      onClick={handleClick}
    >
      {saved ? "★ Saved" : "☆ Save"}
    </button>
  );
}
