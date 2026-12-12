import useUserData from "../context/useUserData";
import "./SaveButton.css";

export default function SaveButton({ id }) {
  const { isSaved, toggleSave } = useUserData();
  const saved = isSaved(id);

  return (
    <button
      type="button"
      className={saved ? "save-btn on" : "save-btn"}
      aria-pressed={saved}
      onClick={() => toggleSave(id)}
    >
      {saved ? "★ Saved" : "☆ Save"}
    </button>
  );
}
