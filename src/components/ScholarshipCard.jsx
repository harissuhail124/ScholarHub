import SaveButton from "./SaveButton";
import { Link } from "react-router-dom";
import Countdown from "./Countdown";
import { formatDate } from "../utils/dates";
import "./ScholarshipCard.css";

export default function ScholarshipCard({ s, compareSelected = false, onToggleCompare }) {
  const fields = s.fields ?? ["All Fields"];

  return (
    <article className={`card ${s.funding === "full" ? "card-full" : ""}`}>
      <div className="card-top">
        <div className="card-tags">
          <span className="tag">{s.level}</span>
          <span className={`tag-funding ${s.funding}`}>
            {s.funding === "full" ? "Full funding" : "Partial"}
          </span>
        </div>
        <Countdown deadline={s.deadline} />
      </div>

      <h3>
        <Link to={`/scholarship/${s.id}`} className="card-title-link">
          {s.name}
        </Link>
      </h3>
      <p className="provider">{s.provider} · {s.country}</p>

      <div className="card-fields" aria-label="Eligible fields">
        {fields.slice(0, 2).map((f) => (
          <span key={f} className="field-pill">{f}</span>
        ))}
        {fields.length > 2 && <span className="field-pill">+{fields.length - 2}</span>}
      </div>

      <dl className="facts">
        <div>
          <dt>Award</dt>
          <dd>
            {s.amount > 0
              ? `${s.currency} ${s.amount.toLocaleString("en-US")}`
              : (s.amountLabel || "Varies")}
          </dd>
        </div>
        <div>
          <dt>Deadline</dt>
          <dd>{formatDate(s.deadline)}</dd>
        </div>
      </dl>

      <div className="card-actions">
        <Link to={`/scholarship/${s.id}`} className="btn">View details</Link>
        <SaveButton id={s.id} name={s.name} />
        {onToggleCompare && (
          <button
            type="button"
            className={compareSelected ? "compare-btn on" : "compare-btn"}
            aria-pressed={compareSelected}
            onClick={() => onToggleCompare(s.id)}
            title="Compare up to 3 scholarships"
          >
            {compareSelected ? "✓ Compare" : "+ Compare"}
          </button>
        )}
      </div>
    </article>
  );
}
