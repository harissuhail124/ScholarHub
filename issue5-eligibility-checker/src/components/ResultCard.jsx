import { Link } from "react-router-dom";
import Countdown from "./Countdown";
import "./ResultCard.css";

const ICON = { pass: "✓", near: "~", fail: "✕" };
const WORD = { pass: "Met", near: "Almost", fail: "Not met" };

export default function ResultCard({ result }) {
  const { scholarship: s, checks, note, overall } = result;

  return (
    <article className={`result ${overall}`}>
      <div className="result-top">
        <div>
          <h3>{s.name}</h3>
          <p className="provider">{s.provider} · {s.country}</p>
        </div>
        <Countdown deadline={s.deadline} />
      </div>

      <ul className="checks">
        {checks.map((c) => (
          <li key={c.label} className={c.status}>
            <span className="icon" aria-hidden="true">{ICON[c.status]}</span>
            <span className="sr-only">{WORD[c.status]}: </span>
            <span>{c.message}</span>
          </li>
        ))}
      </ul>

      {note && <p className="result-note">{note}</p>}

      <Link to={`/scholarship/${s.id}`} className="result-link">View details →</Link>
    </article>
  );
}
