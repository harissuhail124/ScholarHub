import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import scholarships from "../data/scholarships.json";
import Countdown from "../components/Countdown";
import useUserData from "../context/useUserData";
import usePageTitle from "../hooks/usePageTitle";
import { daysLeft, deadlineStatus, formatDate } from "../utils/dates";
import "./Calendar.css";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const pad = (n) => String(n).padStart(2, "0");
// month is 0-based, like Date
const dayKey = (year, month, day) => `${year}-${pad(month + 1)}-${pad(day)}`;
const longDate = (year, month, day) =>
  new Date(year, month, day).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export default function Calendar() {
  usePageTitle("Deadline calendar");
  const { saved } = useUserData();
  const [onlySaved, setOnlySaved] = useState(false);

  const list = useMemo(
    () => (onlySaved ? scholarships.filter((s) => saved.includes(s.id)) : scholarships),
    [onlySaved, saved]
  );

  // deadline (YYYY-MM-DD) -> scholarships due that day
  const byDay = useMemo(() => {
    const map = {};
    list.forEach((s) => {
      (map[s.deadline] ??= []).push(s);
    });
    return map;
  }, [list]);

  const now = new Date();
  const todayKey = dayKey(now.getFullYear(), now.getMonth(), now.getDate());

  // Open on the month of the next deadline, so the calendar is never empty on arrival
  const nextDeadline = scholarships
    .filter((s) => daysLeft(s.deadline) >= 0)
    .map((s) => s.deadline)
    .sort()[0];
  const start = nextDeadline ? new Date(nextDeadline + "T00:00:00") : now;
  const [view, setView] = useState({ year: start.getFullYear(), month: start.getMonth() });
  const [selected, setSelected] = useState(null);

  const { year, month } = view;
  const monthName = new Date(year, month, 1).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });

  const offset = (new Date(year, month, 1).getDay() + 6) % 7; // week starts on Monday
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [
    ...Array(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const monthPrefix = `${year}-${pad(month + 1)}-`;
  const monthItems = list
    .filter((s) => s.deadline.startsWith(monthPrefix))
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  const shown = selected ? byDay[selected] ?? [] : monthItems;

  function move(delta) {
    const d = new Date(year, month + delta, 1);
    setView({ year: d.getFullYear(), month: d.getMonth() });
    setSelected(null);
  }

  function goToday() {
    setView({ year: now.getFullYear(), month: now.getMonth() });
    setSelected(todayKey);
  }

  function goNextDeadline() {
    const next = list
      .filter((s) => daysLeft(s.deadline) >= 0)
      .map((s) => s.deadline)
      .sort()[0];
    if (!next) return;
    const d = new Date(next + "T00:00:00");
    setView({ year: d.getFullYear(), month: d.getMonth() });
    setSelected(next);
  }

  const panelTitle = selected
    ? longDate(...selected.split("-").map((n, i) => (i === 1 ? Number(n) - 1 : Number(n))))
    : `Deadlines in ${monthName}`;

  return (
    <>
      <h1>Deadline calendar</h1>
      <p className="lead">
        Every closing date in one view. Tap a day to see what is due.
      </p>

      <div className="cal-toolbar">
        <div className="cal-nav">
          <button type="button" className="cal-btn" onClick={() => move(-1)} aria-label="Previous month">
            ‹
          </button>
          <h2 aria-live="polite">{monthName}</h2>
          <button type="button" className="cal-btn" onClick={() => move(1)} aria-label="Next month">
            ›
          </button>
        </div>
        <div className="cal-tools">
          <button type="button" className="cal-btn wide" onClick={goToday}>
            Today
          </button>
          <button type="button" className="cal-btn wide" onClick={goNextDeadline}>
            Next deadline
          </button>
          <label className="toggle">
            <input type="checkbox" checked={onlySaved} onChange={(e) => setOnlySaved(e.target.checked)} />
            Only my saved
          </label>
        </div>
      </div>

      <div className="cal-layout">
        <div className="cal-grid" role="grid" aria-label={monthName}>
          {WEEKDAYS.map((w) => (
            <div key={w} className="cal-weekday" role="columnheader">
              {w}
            </div>
          ))}
          {cells.map((day, i) => {
            if (!day) return <div key={`e${i}`} className="cal-cell empty-cell" aria-hidden="true" />;
            const key = dayKey(year, month, day);
            const due = byDay[key] ?? [];
            const classes = [
              "cal-cell",
              key === todayKey ? "today" : "",
              key === selected ? "selected" : "",
              due.length ? "has-due" : "",
            ].join(" ");
            return (
              <button
                key={key}
                type="button"
                role="gridcell"
                className={classes}
                aria-pressed={key === selected}
                aria-label={`${longDate(year, month, day)}${
                  due.length ? `, ${due.length} deadline${due.length === 1 ? "" : "s"}` : ""
                }`}
                onClick={() => setSelected(key === selected ? null : key)}
              >
                <span className="cal-day">{day}</span>
                {due.slice(0, 2).map((s) => (
                  <span key={s.id} title={s.name} className={`cal-chip ${deadlineStatus(daysLeft(s.deadline))}`}>
                    {s.name}
                  </span>
                ))}
                {due.length > 2 && <span className="cal-more">+{due.length - 2} more</span>}
                {due.length > 0 && (
                  <span className="cal-dots" aria-hidden="true">
                    {due.slice(0, 3).map((s) => (
                      <i key={s.id} className={deadlineStatus(daysLeft(s.deadline))} />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <section className="cal-panel" aria-live="polite">
          <h2>{panelTitle}</h2>
          {shown.length === 0 ? (
            <p className="cal-none">
              {selected ? "Nothing is due on this day." : "No deadlines this month."}{" "}
              <button type="button" className="link-btn" onClick={goNextDeadline}>
                Jump to the next deadline
              </button>
            </p>
          ) : (
            <ul className="cal-list">
              {shown.map((s) => (
                <li key={s.id}>
                  <Link to={`/scholarship/${s.id}`}>{s.name}</Link>
                  <span className="cal-sub">
                    {s.provider} · {formatDate(s.deadline)}
                  </span>
                  <Countdown deadline={s.deadline} />
                </li>
              ))}
            </ul>
          )}
          {onlySaved && list.length === 0 && (
            <p className="cal-none">
              You have not saved anything yet. <Link to="/scholarships">Browse scholarships</Link>
            </p>
          )}
        </section>
      </div>
    </>
  );
}
