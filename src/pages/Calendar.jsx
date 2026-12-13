import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import scholarships from "../data/scholarships.json";
import Countdown from "../components/Countdown";
import useUserData from "../context/useUserData";
import { useToast } from "../context/useToast";
import { FIELD_OPTIONS, matchesField } from "../utils/fields";
import {
  buildMonthGrid, pad, todayKey, MONTH_NAMES, WEEKDAYS,
} from "../utils/calendar";
import { daysLeft, deadlineStatus, formatDate } from "../utils/dates";
import { downloadIcs } from "../utils/ics";
import "./Calendar.css";

function initialView() {
  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;

  if (scholarships.some((s) => s.deadline.startsWith(thisMonth))) {
    return { year: now.getFullYear(), month: now.getMonth() };
  }

  const next = scholarships
    .filter((s) => daysLeft(s.deadline) >= 0)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))[0];

  if (next) {
    const [y, m] = next.deadline.split("-").map(Number);
    return { year: y, month: m - 1 };
  }
  return { year: now.getFullYear(), month: now.getMonth() };
}

const statusOf = (s) => deadlineStatus(daysLeft(s.deadline));

export default function Calendar() {
  const { saved } = useUserData();
  const { showToast } = useToast();
  const [view, setView] = useState(initialView);
  const [selected, setSelected] = useState(null);
  const [onlySaved, setOnlySaved] = useState(false);
  const [field, setField] = useState("all");

  const list = useMemo(() => {
    let items = onlySaved ? scholarships.filter((s) => saved.includes(s.id)) : scholarships;
    if (field !== "all") items = items.filter((s) => matchesField(s, field));
    return items;
  }, [onlySaved, saved, field]);

  const byDate = useMemo(() => {
    const map = {};
    list.forEach((s) => {
      (map[s.deadline] ??= []).push(s);
    });
    return map;
  }, [list]);

  const cells = buildMonthGrid(view.year, view.month);
  const today = todayKey();

  const monthPrefix = `${view.year}-${pad(view.month + 1)}`;
  const monthItems = list
    .filter((s) => s.deadline.startsWith(monthPrefix))
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  const shown = selected ? byDate[selected] ?? [] : monthItems;
  const upcoming = list.filter((s) => daysLeft(s.deadline) >= 0);

  const move = (step) => {
    const d = new Date(view.year, view.month + step, 1);
    setView({ year: d.getFullYear(), month: d.getMonth() });
    setSelected(null);
  };

  const goToday = () => {
    const now = new Date();
    setView({ year: now.getFullYear(), month: now.getMonth() });
    setSelected(null);
  };

  const jumpNextDeadline = () => {
    const next = upcoming.sort((a, b) => a.deadline.localeCompare(b.deadline))[0];
    if (!next) return;
    const [y, m] = next.deadline.split("-").map(Number);
    setView({ year: y, month: m - 1 });
    setSelected(next.deadline);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Deadline calendar</h1>
          <p className="lead">
            Spot monthly deadline clusters across {list.length} scholarships, or filter to your saved list and export reminders.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-accent"
          disabled={upcoming.length === 0}
          onClick={() => {
            downloadIcs(upcoming);
            showToast(`Exported ${upcoming.length} upcoming deadlines (.ics)`);
          }}
        >
          Export {upcoming.length} deadlines (.ics)
        </button>
      </div>

      <div className="cal-toolbar">
        <div className="cal-nav">
          <button type="button" className="cal-step" onClick={() => move(-1)} aria-label="Previous month">←</button>
          <h2>{MONTH_NAMES[view.month]} {view.year}</h2>
          <button type="button" className="cal-step" onClick={() => move(1)} aria-label="Next month">→</button>
          <button type="button" className="today-btn" onClick={goToday}>Today</button>
          <button
            type="button"
            className="today-btn"
            disabled={upcoming.length === 0}
            onClick={jumpNextDeadline}
          >
            Next deadline
          </button>
        </div>

        <div className="cal-filters">
          <select
            aria-label="Filter calendar by field"
            value={field}
            onChange={(e) => {
              setField(e.target.value);
              setSelected(null);
            }}
          >
            <option value="all">All fields</option>
            {FIELD_OPTIONS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>

          <label className="saved-toggle">
            <input
              type="checkbox"
              checked={onlySaved}
              onChange={(e) => setOnlySaved(e.target.checked)}
            />
            Only saved ({saved.length})
          </label>
        </div>
      </div>

      <div className="cal-grid" role="grid" aria-label={`${MONTH_NAMES[view.month]} ${view.year}`}>
        {WEEKDAYS.map((w) => (
          <div key={w} className="cal-weekday" role="columnheader">{w}</div>
        ))}

        {cells.map((cell, i) => {
          if (!cell) return <div key={`empty-${i}`} className="cal-cell blank" />;

          const items = byDate[cell.key] ?? [];
          const classes = ["cal-cell"];
          if (cell.key === today) classes.push("today");
          if (cell.key === selected) classes.push("selected");
          if (items.length) classes.push("has-events");

          const label = `${cell.day} ${MONTH_NAMES[view.month]} ${view.year}` +
            (items.length ? `, ${items.length} deadline${items.length > 1 ? "s" : ""}` : "");

          const body = (
            <>
              <span className="cal-day">{cell.day}</span>
              <span className="chips">
                {items.slice(0, 2).map((s) => (
                  <span key={s.id} className={`chip ${statusOf(s)}`} title={s.name}>{s.name}</span>
                ))}
                {items.length > 2 && <span className="more">+{items.length - 2} more</span>}
              </span>
              <span className="dots">
                {items.map((s) => <span key={s.id} className={`dot ${statusOf(s)}`} />)}
              </span>
            </>
          );

          return items.length ? (
            <button
              key={cell.key}
              type="button"
              className={classes.join(" ")}
              aria-label={label}
              aria-pressed={cell.key === selected}
              onClick={() => setSelected(cell.key === selected ? null : cell.key)}
            >
              {body}
            </button>
          ) : (
            <div key={cell.key} className={classes.join(" ")} aria-label={label}>{body}</div>
          );
        })}
      </div>

      <ul className="legend" aria-label="Colour guide">
        <li><span className="dot open" /> More than 14 days left</li>
        <li><span className="dot soon" /> Closing within 14 days</li>
        <li><span className="dot expired" /> Closed</li>
      </ul>

      <section className="cal-list">
        <div className="cal-list-head">
          <h2>
            {selected
              ? `Deadlines on ${formatDate(selected)} (${shown.length})`
              : `Deadlines in ${MONTH_NAMES[view.month]} ${view.year} (${shown.length})`}
          </h2>
          {selected && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelected(null)}>
              Show whole month
            </button>
          )}
        </div>

        {shown.length === 0 ? (
          <p className="muted">
            {onlySaved && saved.length === 0
              ? "You have not saved any scholarships yet."
              : "No deadlines in this period."}
          </p>
        ) : (
          <ul className="event-list">
            {shown.map((s) => (
              <li key={s.id}>
                <div>
                  <Link to={`/scholarship/${s.id}`}>{s.name}</Link>
                  <p className="muted">{s.provider} · {s.country} · due {formatDate(s.deadline)}</p>
                </div>
                <Countdown deadline={s.deadline} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
