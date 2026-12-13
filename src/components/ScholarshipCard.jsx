import SaveButton from "./SaveButton";
import { Link } from "react-router-dom";
import Countdown from "./Countdown";
import { formatDate } from "../utils/dates";
import { formatAmount } from "../utils/money";
import { fieldsText } from "../data/fields";
import "./ScholarshipCard.css";

export default function ScholarshipCard({ s }) {
  return (
    <article className="card">
      <div className="card-top">
        <span className="tag">{s.level}</span>
        <Countdown deadline={s.deadline} />
      </div>

      <h3>{s.name}</h3>
      <p className="provider">{s.provider} · {s.country}</p>
      <p className="card-fields">Field: {fieldsText(s)}</p>

      <dl className="facts">
        <div>
          <dt>Amount</dt>
          <dd>{formatAmount(s)}</dd>
        </div>
        <div>
          <dt>Funding</dt>
          <dd>{s.funding}</dd>
        </div>
        <div>
          <dt>Deadline</dt>
          <dd>{formatDate(s.deadline)}</dd>
        </div>
      </dl>

      <div className="card-actions">
  <Link to={`/scholarship/${s.id}`} className="btn">View details</Link>
  <SaveButton id={s.id} />
</div>
    </article>
  );
}
