import usePageTitle from "../hooks/usePageTitle";
import { formatAmount } from "../utils/money";
import { fieldsText } from "../data/fields";
import SaveButton from "../components/SaveButton";
import StatusSelect from "../components/StatusSelect";
import { Link, useParams } from "react-router-dom";
import scholarships from "../data/scholarships.json";
import details from "../data/details.json";
import Countdown from "../components/Countdown";
import DocumentChecklist from "../components/DocumentChecklist";
import useLocalStorage from "../hooks/useLocalStorage";
import { readiness } from "../utils/readiness";
import { formatDate } from "../utils/dates";
import "./Details.css";

export default function Details() {
  const { id } = useParams();
  const [myDocs, setMyDocs] = useLocalStorage("sh_docs", {});

  const s = scholarships.find((item) => item.id === id);
  usePageTitle(s?.name);
  const d = details[id];

  if (!s || !d) {
    return (
      <div className="empty">
        <h2>Scholarship not found</h2>
        <p>This scholarship may have been removed, or the link is wrong.</p>
        <Link to="/scholarships" className="btn">Back to all scholarships</Link>
      </div>
    );
  }

  const toggleDoc = (docId) => setMyDocs({ ...myDocs, [docId]: !myDocs[docId] });
  const score = readiness(d.documents, myDocs);

  return (
    <article className="details">
      <Link to="/scholarships" className="back">← All scholarships</Link>

      <header className="details-head">
        <div className="details-meta">
          <span className="tag">{s.level}</span>
          <Countdown deadline={s.deadline} />
        </div>
        <h1>{s.name}</h1>
        <p className="provider">{s.provider} · {s.country}</p>
        <p className="summary">{d.summary}</p>
        <div className="details-actions">
  <SaveButton id={s.id} />
  <StatusSelect id={s.id} />
</div>
      </header>

      <dl className="key-facts">
        <div>
          <dt>{s.amount == null ? "Funding value" : "Amount (per year)"}</dt>
          <dd>{formatAmount(s)}</dd>
          {s.amount != null && s.currency !== "PKR" && (
            <small>about PKR {s.amountPKR.toLocaleString("en-US")}</small>
          )}
        </div>
        <div>
          <dt>Field of study</dt>
          <dd>{fieldsText(s, 4)}</dd>
        </div>
        <div>
          <dt>Funding</dt>
          <dd>{s.funding}</dd>
        </div>
        <div>
          <dt>Deadline</dt>
          <dd>{formatDate(s.deadline)}</dd>
        </div>
        <div>
          <dt>Last verified</dt>
          <dd>{formatDate(s.lastVerified)}</dd>
        </div>
      </dl>

      <div className="details-grid">
        <section>
          <h2>Eligibility</h2>
          <ul className="bullets">
            {d.eligibility.map((item) => <li key={item}>{item}</li>)}
          </ul>

          <h2>Benefits</h2>
          <ul className="bullets">
            {d.benefits.map((item) => <li key={item}>{item}</li>)}
          </ul>

          <h2>How to apply</h2>
          <ol className="steps">
            {d.howToApply.map((item) => <li key={item}>{item}</li>)}
          </ol>
        </section>

        <aside className="docs-card">
          <h2>Your documents</h2>
          <p className="docs-note">
            Typical documents for this scholarship. Always confirm the exact list on the official page.
          </p>

          <div className="readiness" aria-label={`Readiness ${score} percent`}>
            <div className="readiness-label">
              <span>Readiness</span>
              <strong>{score}%</strong>
            </div>
            <div className="bar">
              <div className="bar-fill" style={{ width: `${score}%` }} />
            </div>
          </div>

          <DocumentChecklist docIds={d.documents} myDocs={myDocs} onToggle={toggleDoc} />

          <a href={s.link} target="_blank" rel="noreferrer" className="btn official">
            Open the official page
          </a>
        </aside>
      </div>
    </article>
  );
}
