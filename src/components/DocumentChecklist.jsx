import { documentLabel } from "../utils/readiness";
import "./DocumentChecklist.css";

export default function DocumentChecklist({ docIds, myDocs, onToggle }) {
  return (
    <ul className="checklist">
      {docIds.map((id) => (
        <li key={id}>
          <label>
            <input
              type="checkbox"
              checked={Boolean(myDocs[id])}
              onChange={() => onToggle(id)}
            />
            <span>{documentLabel(id)}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}
