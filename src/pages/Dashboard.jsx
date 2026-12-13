import usePageTitle from "../hooks/usePageTitle";
import { Link } from "react-router-dom";
import scholarships from "../data/scholarships.json";
import details from "../data/details.json";
import Countdown from "../components/Countdown";
import StatusSelect from "../components/StatusSelect";
import useUserData from "../context/useUserData";
import useLocalStorage from "../hooks/useLocalStorage";
import { readiness } from "../utils/readiness";
import { daysLeft, formatDate, CLOSING_SOON_DAYS } from "../utils/dates";
import { STATUSES } from "../utils/status";
import "./Dashboard.css";

export default function Dashboard() {
  usePageTitle("My dashboard");
  const { saved, toggleSave, getStatus } = useUserData();
  const [myDocs] = useLocalStorage("sh_docs", {});

  // Turn saved ids into full scholarship records (ignore ids that no longer exist)
  const items = saved
    .map((id) => scholarships.find((s) => s.id === id))
    .filter(Boolean);

  const upcoming = items
    .filter((s) => daysLeft(s.deadline) >= 0)
    .sort((a, b) => daysLeft(a.deadline) - daysLeft(b.deadline));

  const closingSoon = upcoming.filter((s) => daysLeft(s.deadline) <= CLOSING_SOON_DAYS).length;
  const submitted = items.filter((s) => getStatus(s.id) === "submitted").length;

  if (items.length === 0) {
    return (
      <>
        <h1>Your dashboard</h1>
        <div className="empty">
          <h3>No saved scholarships yet</h3>
          <p>Save scholarships to track deadlines, documents and progress here.</p>
          <div className="empty-actions">
            <Link to="/scholarships" className="btn">Browse scholarships</Link>
            <Link to="/eligibility" className="btn alt">Check my eligibility</Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <h1>Your dashboard</h1>
      <p className="lead">Everything you are tracking, in one place.</p>

      <section className="stats">
        <div className="stat">
          <strong>{items.length}</strong>
          <span>Saved</span>
        </div>
        <div className="stat">
          <strong>{closingSoon}</strong>
          <span>Closing within 14 days</span>
        </div>
        <div className="stat">
          <strong>{submitted}</strong>
          <span>Submitted</span>
        </div>
      </section>

      <section className="panel">
        <h2>Application progress</h2>
        <div className="progress-row">
          {STATUSES.map((st) => (
            <div key={st.value} className="progress-chip">
              <strong>{items.filter((s) => getStatus(s.id) === st.value).length}</strong>
              <span>{st.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>Next deadlines</h2>
        {upcoming.length === 0 ? (
          <p className="muted">All your saved scholarships have closed.</p>
        ) : (
          <ol className="deadline-list">
            {upcoming.slice(0, 3).map((s) => (
              <li key={s.id}>
                <Link to={`/scholarship/${s.id}`}>{s.name}</Link>
                <span>{formatDate(s.deadline)}</span>
                <Countdown deadline={s.deadline} />
              </li>
            ))}
          </ol>
        )}
      </section>

      <section>
        <h2>Saved scholarships</h2>
        <div className="saved-list">
          {items.map((s) => {
            const score = readiness(details[s.id]?.documents ?? [], myDocs);
            return (
              <article key={s.id} className="saved-item">
                <div className="saved-main">
                  <h3><Link to={`/scholarship/${s.id}`}>{s.name}</Link></h3>
                  <p className="muted">{s.provider} · {s.country}</p>
                  <div className="saved-meta">
                    <Countdown deadline={s.deadline} />
                    <span className="muted">Due {formatDate(s.deadline)}</span>
                  </div>
                </div>

                <div className="saved-side">
                  <div className="mini-ready" aria-label={`Readiness ${score} percent`}>
                    <div className="mini-ready-label">
                      <span>Documents ready</span>
                      <strong>{score}%</strong>
                    </div>
                    <div className="mini-bar">
                      <div className="mini-bar-fill" style={{ width: `${score}%` }} />
                    </div>
                  </div>
                  <StatusSelect id={s.id} />
                  <button type="button" className="remove" onClick={() => toggleSave(s.id)}>
                    Remove
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
