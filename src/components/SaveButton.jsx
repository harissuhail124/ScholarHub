import { useLocation, useNavigate } from "react-router-dom";
import useUserData from "../context/useUserData";
import useAuth from "../context/useAuth";
import { useToast } from "../context/useToast";
import "./SaveButton.css";

export default function SaveButton({ id, name }) {
  const { isSaved, toggleSave } = useUserData();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const saved = user ? isSaved(id) : false;

  const handleClick = () => {
    if (!user) {
      navigate("/login", {
        state: { from: `${location.pathname}${location.search}`, message: "Log in to save scholarships" },
      });
      return;
    }
    toggleSave(id);
    showToast(saved ? `Removed${name ? ` "${name}"` : ""} from saved` : `Saved${name ? ` "${name}"` : ""} to your dashboard`);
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
