import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import scholarships from "../data/scholarships.json";
import ScholarshipCard from "../components/ScholarshipCard";
import Countdown from "../components/Countdown";
import { FIELD_OPTIONS, matchesField } from "../utils/fields";
import { daysLeft, formatDate } from "../utils/dates";
import { useToast } from "../context/useToast";
import "./Home.css";

const countries = [...new Set(scholarships.map((s) => s.country))].sort();
const levels = ["undergraduate", "postgraduate"];
const fundings = [...new Set(scholarships.map((s) => s.funding))];
const PAGE_SIZE = 24;

const cap = (text) => text.charAt(0).toUpperCase() + text.slice(1);

const getParam = (key, fallback) =>
  new URLSearchParams(window.location.search).get(key) || fallback;

export default function Home() {
  const { showToast } = useToast();
  const [search, setSearch] = useState(() => getParam("q", ""));
  const [country, setCountry] = useState(() => getParam("country", "all"));
  const [level, setLevel] = useState(() => getParam("level", "all"));
  const [field, setField] = useState(() => getParam("field", "all"));
  const [funding, setFunding] = useState(() => getParam("funding", "all"));
  const [sortBy, setSortBy] = useState(() => getParam("sort", "deadline"));
  const [hideClosed, setHideClosed] = useState(() => getParam("open", "") === "1");
  const [soonOnly, setSoonOnly] = useState(false);
  const [viewMode, setViewMode] = useState("grid");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [compareIds, setCompareIds] = useState([]);
  const dialogRef = useRef(null);

  useEffect(() => {
    const p = new URLSearchParams();
    if (search) p.set("q", search);
    if (country !== "all") p.set("country", country);
    if (level !== "all") p.set("level", level);
    if (field !== "all") p.set("field", field);
    if (funding !== "all") p.set("funding", funding);
    if (sortBy !== "deadline") p.set("sort", sortBy);
    if (hideClosed) p.set("open", "1");
    const qs = p.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`
    );
  }, [search, country, level, field, funding, sortBy, hideClosed]);

  const isClosed = (s) => daysLeft(s.deadline) < 0;

  const results = scholarships
    .filter((s) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      const text = `${s.name} ${s.provider} ${s.country} ${(s.fields ?? []).join(" ")}`.toLowerCase();
      return text.includes(q);
    })
    .filter((s) => country === "all" || s.country === country)
    .filter((s) => level === "all" || (s.levels ? s.levels.includes(level) : s.level === level))
    .filter((s) => matchesField(s, field))
    .filter((s) => funding === "all" || s.funding === funding)
    .filter((s) => !hideClosed || !isClosed(s))
    .filter((s) => !soonOnly || (daysLeft(s.deadline) >= 0 && daysLeft(s.deadline) <= 30))
    .sort((a, b) => {
      if (sortBy === "amount") return (b.amountPKR || 0) - (a.amountPKR || 0);
      if (sortBy === "newest") return new Date(b.addedOn) - new Date(a.addedOn);
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (isClosed(a) !== isClosed(b)) return isClosed(a) ? 1 : -1;
      return new Date(a.deadline) - new Date(b.deadline);
    });

  const shownResults = results.slice(0, visibleCount);
  const fullFundedMatches = results.filter((s) => s.funding === "full").length;
  const openMatches = results.filter((s) => !isClosed(s)).length;

  const hasFilters =
    search !== "" ||
    country !== "all" ||
    level !== "all" ||
    field !== "all" ||
    funding !== "all" ||
    hideClosed ||
    soonOnly;

  function clearAll() {
    setSearch("");
    setCountry("all");
    setLevel("all");
    setField("all");
    setFunding("all");
    setHideClosed(false);
    setSoonOnly(false);
    setVisibleCount(PAGE_SIZE);
  }

  function toggleCompare(id) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        showToast("You can compare up to 3 scholarships at once");
        return prev;
      }
      return [...prev, id];
    });
  }

  const compareItems = compareIds
    .map((id) => scholarships.find((s) => s.id === id))
    .filter(Boolean);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Explore scholarships</h1>
          <p className="lead">
            Showing <strong>{results.length}</strong> matching scholarships out of {scholarships.length},
            sorted and filterable by field, country, funding, and deadline.
          </p>
        </div>

        <div className="browse-stats" aria-label="Result summary">
          <div className="mini-stat">
            <strong>{openMatches}</strong>
            <span>Open now</span>
          </div>
          <div className="mini-stat">
            <strong>{fullFundedMatches}</strong>
            <span>Fully funded</span>
          </div>
          <div className="view-switch" role="group" aria-label="View mode">
            <button
              type="button"
              className={viewMode === "grid" ? "active" : ""}
              aria-pressed={viewMode === "grid"}
              onClick={() => setViewMode("grid")}
            >
              Grid
            </button>
            <button
              type="button"
              className={viewMode === "list" ? "active" : ""}
              aria-pressed={viewMode === "list"}
              onClick={() => setViewMode("list")}
            >
              List
            </button>
          </div>
        </div>
      </div>

      <section className="filter-panel" aria-label="Filter scholarships">
        <div className="filters">
          <input
            type="search"
            aria-label="Search scholarships"
            placeholder="Search by name, university, country, or field..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
          />

          <select
            aria-label="Filter by field of study"
            value={field}
            onChange={(e) => {
              setField(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
          >
            <option value="all">All fields</option>
            {FIELD_OPTIONS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>

          <select
            aria-label="Filter by country"
            value={country}
            onChange={(e) => {
              setCountry(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
          >
            <option value="all">All countries</option>
            {countries.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            aria-label="Filter by level"
            value={level}
            onChange={(e) => {
              setLevel(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
          >
            <option value="all">All levels</option>
            {levels.map((l) => (
              <option key={l} value={l}>{cap(l)}</option>
            ))}
          </select>

          <select
            aria-label="Filter by funding"
            value={funding}
            onChange={(e) => {
              setFunding(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
          >
            <option value="all">All funding</option>
            {fundings.map((f) => (
              <option key={f} value={f}>{cap(f)}</option>
            ))}
          </select>

          <select
            aria-label="Sort scholarships"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="deadline">Sort: Deadline (soonest)</option>
            <option value="amount">Sort: Award value (highest)</option>
            <option value="newest">Sort: Recently added</option>
            <option value="name">Sort: Name (A–Z)</option>
          </select>
        </div>

        <div className="quick-chips">
          <button
            type="button"
            className={`chip-btn ${funding === "full" ? "on" : ""}`}
            aria-pressed={funding === "full"}
            onClick={() => {
              setFunding(funding === "full" ? "all" : "full");
              setVisibleCount(PAGE_SIZE);
            }}
          >
            Fully funded only
          </button>

          <button
            type="button"
            className={`chip-btn ${soonOnly ? "on" : ""}`}
            aria-pressed={soonOnly}
            onClick={() => {
              setSoonOnly((v) => !v);
              setVisibleCount(PAGE_SIZE);
            }}
          >
            Closing within 30 days
          </button>

          <label className="toggle">
            <input
              type="checkbox"
              checked={hideClosed}
              onChange={(e) => {
                setHideClosed(e.target.checked);
                setVisibleCount(PAGE_SIZE);
              }}
            />
            Hide closed
          </label>

          {hasFilters && (
            <button type="button" className="clear-btn" onClick={clearAll}>
              Reset all filters
            </button>
          )}
        </div>
      </section>

      {results.length === 0 ? (
        <div className="empty">
          <h3>No scholarships match these filters</h3>
          <p>Try widening your field, country, or clearing the search box.</p>
          {hasFilters && (
            <button type="button" className="btn" onClick={clearAll}>
              Clear filters
            </button>
          )}
        </div>
      ) : viewMode === "grid" ? (
        <>
          <section className="grid">
            {shownResults.map((s) => (
              <ScholarshipCard
                key={s.id}
                s={s}
                compareSelected={compareIds.includes(s.id)}
                onToggleCompare={toggleCompare}
              />
            ))}
          </section>
          {results.length > visibleCount && (
            <div className="load-more-wrap">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              >
                Show more ({results.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="table-wrap">
            <table className="scholar-table">
              <thead>
                <tr>
                  <th>Scholarship</th>
                  <th>Field</th>
                  <th>Level</th>
                  <th>Funding</th>
                  <th>Deadline</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {shownResults.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <Link to={`/scholarship/${s.id}`} className="table-title">
                        {s.name}
                      </Link>
                      <div className="table-sub">{s.provider} · {s.country}</div>
                    </td>
                    <td>{(s.fields ?? ["All Fields"]).slice(0, 2).join(", ")}</td>
                    <td className="cap">{s.level}</td>
                    <td className="cap">{s.funding}</td>
                    <td>
                      <div>{formatDate(s.deadline)}</div>
                      <Countdown deadline={s.deadline} />
                    </td>
                    <td className="table-actions">
                      <Link to={`/scholarship/${s.id}`} className="btn btn-sm">Details</Link>
                      <button
                        type="button"
                        className={`compare-btn ${compareIds.includes(s.id) ? "on" : ""}`}
                        onClick={() => toggleCompare(s.id)}
                      >
                        {compareIds.includes(s.id) ? "✓" : "+"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {results.length > visibleCount && (
            <div className="load-more-wrap">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              >
                Show more ({results.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      )}

      {compareItems.length > 0 && (
        <div className="compare-bar" role="region" aria-label="Selected scholarships to compare">
          <div className="compare-bar-items">
            <strong>Compare ({compareItems.length}/3):</strong>
            {compareItems.map((s) => (
              <span key={s.id} className="compare-pill">
                {s.name.slice(0, 28)}{s.name.length > 28 ? "…" : ""}
                <button
                  type="button"
                  aria-label={`Remove ${s.name} from compare`}
                  onClick={() => toggleCompare(s.id)}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="compare-bar-actions">
            <button
              type="button"
              className="btn btn-accent btn-sm"
              disabled={compareItems.length < 2}
              onClick={() => dialogRef.current?.showModal()}
            >
              Compare now
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCompareIds([])}>
              Clear
            </button>
          </div>
        </div>
      )}

      <dialog
        ref={dialogRef}
        className="compare-dialog"
        aria-labelledby="compare-heading"
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current.close();
        }}
      >
        <div className="compare-dialog-head">
          <h2 id="compare-heading">Side-by-side comparison</h2>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => dialogRef.current?.close()}
          >
            Close
          </button>
        </div>
        <div className="table-wrap">
          <table className="compare-table">
            <thead>
              <tr>
                <th>Attribute</th>
                {compareItems.map((s) => (
                  <th key={s.id}>
                    <Link to={`/scholarship/${s.id}`} onClick={() => dialogRef.current?.close()}>
                      {s.name}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>Provider</th>
                {compareItems.map((s) => <td key={s.id}>{s.provider}</td>)}
              </tr>
              <tr>
                <th>Country</th>
                {compareItems.map((s) => <td key={s.id}>{s.country}</td>)}
              </tr>
              <tr>
                <th>Level</th>
                {compareItems.map((s) => <td key={s.id} className="cap">{s.level}</td>)}
              </tr>
              <tr>
                <th>Fields</th>
                {compareItems.map((s) => <td key={s.id}>{(s.fields ?? ["All Fields"]).join(", ")}</td>)}
              </tr>
              <tr>
                <th>Funding</th>
                {compareItems.map((s) => <td key={s.id} className="cap">{s.funding}</td>)}
              </tr>
              <tr>
                <th>Award</th>
                {compareItems.map((s) => (
                  <td key={s.id}>
                    {s.amount > 0 ? `${s.currency} ${s.amount.toLocaleString("en-US")}` : (s.amountLabel || "Varies")}
                  </td>
                ))}
              </tr>
              <tr>
                <th>Deadline</th>
                {compareItems.map((s) => <td key={s.id}>{formatDate(s.deadline)}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
      </dialog>
    </>
  );
}
