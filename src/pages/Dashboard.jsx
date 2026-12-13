import { useState } from "react";
import { Link } from "react-router-dom";
import scholarships from "../data/scholarships.json";
import details from "../data/details.json";
import Countdown from "../components/Countdown";
import StatusSelect from "../components/StatusSelect";
import useUserData from "../context/useUserData";
import useAuth from "../context/useAuth";
import { useToast } from "../context/useToast";
import useLocalStorage from "../hooks/useLocalStorage";
import { readiness } from "../utils/readiness";
import { daysLeft, formatDate, CLOSING_SOON_DAYS } from "../utils/dates";
import { STATUSES } from "../utils/status";
import { downloadIcs } from "../utils/ics";
import "./Dashboard.css";

export default function Dashboard() {
  const { saved, toggleSave, getStatus } = useUserData();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [myDocs] = useLocalStorage("sh_docs", {});
  const [statusFilter, setStatusFilter] = useState("all");

  const items = saved
    .map((id) => scholarships.find((s) => s.id === id))
    .filter(Boolean);

  const upcoming = items
    .filter((s) => daysLeft(s.deadline) >= 0)
    .sort((a, b) => daysLeft(a.deadline) - daysLeft(b.deadline));

  const closingSoon = upcoming.filter((s) => daysLeft(s.deadline) <= CLOSING_SOON_DAYS).length;
  const submitted = items.filter((s) => getStatus(s.id) === "submitted").length;
  const avgReady = items.length
    ? Math.round(
        items.reduce((sum, s) => sum + readiness(details[s.id]?.documents ?? [], myDocs), 0) / items.length
      )
    : 0;

  const shownItems =
    statusFilter === "all"
      ? items
      : items.filter((s) => getStatus(s.id) === statusFilter);

  if (items.length === 0) {
    return (
      <>
        <div className="page-head">
          <div>
            <h1>{user ? `${user.name.split(" ")[0]}’s dashboard` : "Your dashboard"}</h1>
            <p className="lead">Track saved scholarships, document readiness, and submission status.</p>
          </div>
        </div>

        {!user && (
          <div className="guest-banner">
            <p>You’re browsing as a guest. Log in to save and track scholarships under your profile.</p>
            <Link to="/login" className="btn btn-sm">Log in / Sign up</Link>
          </div>
        )}

        <div className="empty">
          <h3>No saved scholarships yet</h3>
          <p>Browse the catalog or run the eligibility checker to bookmark scholarships you want to apply for.</p>
          <div className="empty-actions">
            <Link to="/scholarships" className="btn">Browse scholarships</Link>
            <Link to="/eligibility" className="btn btn-outline">Check my eligibility</Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{user ? `${user.name.split(" ")[0]}’s dashboard` : "Your dashboard"}</h1>
          <p className="lead">Everything you are actively preparing and tracking, in one place.</p>
        </div>
        <button
          type="button"
          className="btn btn-accent"
          disabled={upcoming.length === 0}
          onClick={() => {
            downloadIcs(upcoming, "my-scholarships.ics");
            showToast(`Exported ${upcoming.length} saved deadlines (.ics)`);
          }}
        >
          Export saved deadlines (.ics)
        </button>
      </div>

      <section className="stats">
        <div className="stat">
          <strong>{items.length}</strong>
          <span>Saved scholarships</span>
        </div>
        <div className="stat">
          <strong>{closingSoon}</strong>
          <span>Closing within 14 days</span>
        </div>
        <div className="stat">
          <strong>{submitted}</strong>
          <span>Submitted</span>
        </div>
        <div className="stat">
          <strong>{avgReady}%</strong>
          <span>Avg document readiness</span>
        </div>
      </section>

      <section className="panel">
        <h2>Application pipeline</h2>
        <div className="progress-row">
          <button
            type="button"
            className={`progress-chip ${statusFilter === "all" ? "active" : ""}`}
            onClick={() => setStatusFilter("all")}
          >
            <strong>{items.length}</strong>
            <span>All saved</span>
          </button>
          {STATUSES.map((st) => {
            const count = items.filter((s) => getStatus(s.id) === st.value).length;
            return (
              <button
                key={st.value}
                type="button"
                className={`progress-chip ${statusFilter === st.value ? "active" : ""}`}
                onClick={() => setStatusFilter(statusFilter === st.value ? "all" : st.value)}
              >
                <strong>{count}</strong>
                <span>{st.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="panel">
        <h2>Next deadlines</h2>
        {upcoming.length === 0 ? (
          <p className="muted">All your saved scholarships have closed.</p>
        ) : (
          <ol className="deadline-list">
            {upcoming.slice(0, 4).map((s) => (
              <li key={s.id}>
                <Link to={`/scholarship/${s.id}`}>{s.name}</Link>
                <span className="muted">{formatDate(s.deadline)}</span>
                <Countdown deadline={s.deadline} />
              </li>
            ))}
          </ol>
        )}
      </section>

      <section>
        <div className="saved-head">
          <h2>
            Saved scholarships {statusFilter !== "all" ? `(${shownItems.length})` : ""}
          </h2>
          {statusFilter !== "all" && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setStatusFilter("all")}>
              Show all
            </button>
          )}
        </div>

        <div className="saved-list">
          {shownItems.map((s) => {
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
                  <button
                    type="button"
                    className="remove"
                    onClick={() => {
                      toggleSave(s.id);
                      showToast(`Removed "${s.name}" from saved`);
                    }}
                  >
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
