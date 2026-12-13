import { Link, useParams } from "react-router-dom";
import scholarships from "../data/scholarships.json";
import details from "../data/details.json";
import Countdown from "../components/Countdown";
import SaveButton from "../components/SaveButton";
import StatusSelect from "../components/StatusSelect";
import DocumentChecklist from "../components/DocumentChecklist";
import ScholarshipCard from "../components/ScholarshipCard";
import useLocalStorage from "../hooks/useLocalStorage";
import { readiness } from "../utils/readiness";
import { formatDate } from "../utils/dates";
import { downloadIcs } from "../utils/ics";
import { useToast } from "../context/useToast";
import "./Details.css";

export default function Details() {
  const { id } = useParams();
  const [myDocs, setMyDocs] = useLocalStorage("sh_docs", {});
  const { showToast } = useToast();

  const s = scholarships.find((item) => item.id === id);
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
  const fields = s.fields ?? ["All Fields"];

  const related = scholarships
    .filter((item) => item.id !== s.id)
    .filter(
      (item) =>
        item.country === s.country ||
        (item.fields ?? []).some((f) => fields.includes(f))
    )
    .slice(0, 3);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Scholarship link copied to clipboard");
    } catch {
      showToast("Copy failed — copy the URL from your browser bar");
    }
  };

  const handleDownloadIcs = () => {
    const slug = s.id || "scholarship";
    downloadIcs([s], `scholarhub-${slug}.ics`);
    showToast("Calendar reminder (.ics) downloaded");
  };

  return (
    <article className="details">
      <Link to="/scholarships" className="back">← All scholarships</Link>

      <header className="details-head">
        <div className="details-meta">
          <span className="tag">{s.level}</span>
          <span className={`tag-funding ${s.funding}`}>
            {s.funding === "full" ? "Full funding" : "Partial funding"}
          </span>
          <Countdown deadline={s.deadline} />
        </div>

        <h1>{s.name}</h1>
        <p className="provider">{s.provider} · {s.country}</p>
        <p className="summary">{d.summary}</p>

        <div className="details-actions">
          <SaveButton id={s.id} name={s.name} />
          <StatusSelect id={s.id} />
          <button type="button" className="btn btn-outline btn-sm" onClick={handleDownloadIcs}>
            Add to calendar (.ics)
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleCopyLink}>
            Copy link
          </button>
        </div>
      </header>

      <dl className="key-facts">
        <div>
          <dt>Award (per year)</dt>
          <dd>
            {s.amount > 0
              ? `${s.currency} ${s.amount.toLocaleString("en-US")}`
              : (s.amountLabel || "Varies")}
          </dd>
          {s.amount > 0 && s.amountPKR > 0 && s.currency !== "PKR" && (
            <small>about PKR {s.amountPKR.toLocaleString("en-US")}</small>
          )}
        </div>
        <div>
          <dt>Funding</dt>
          <dd className="cap">{s.funding}</dd>
        </div>
        <div>
          <dt>Fields of study</dt>
          <dd>{fields.join(", ")}</dd>
        </div>
        <div>
          <dt>Deadline</dt>
          <dd>{formatDate(s.deadline)}</dd>
          {s.deadlineNote && <small>{s.deadlineNote}</small>}
        </div>
        <div>
          <dt>Last verified</dt>
          <dd>{formatDate(s.lastVerified)}</dd>
        </div>
      </dl>

      <div className="details-grid">
        <div className="details-body">
          <section className="info-card">
            <h2>Eligibility</h2>
            <ul className="bullets">
              {d.eligibility.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>

          <section className="info-card">
            <h2>Benefits</h2>
            <ul className="bullets">
              {d.benefits.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>

          <section className="info-card">
            <h2>How to apply</h2>
            <ol className="steps">
              {d.howToApply.map((item) => <li key={item}>{item}</li>)}
            </ol>
          </section>
        </div>

        <aside className="docs-card">
          <h2>Document readiness</h2>
          <p className="docs-note">
            Check off documents you already have ready. Always confirm exact requirements on the official portal.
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

          <a href={s.link} target="_blank" rel="noreferrer" className="btn btn-accent official">
            Open official application page ↗
          </a>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="related-band">
          <h2>Similar scholarships you might consider</h2>
          <div className="grid">
            {related.map((item) => (
              <ScholarshipCard key={item.id} s={item} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
