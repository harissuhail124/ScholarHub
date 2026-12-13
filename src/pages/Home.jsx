import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import scholarships from "../data/scholarships.json";
import ScholarshipCard from "../components/ScholarshipCard";
import { FIELDS, matchesField } from "../data/fields";
import usePageTitle from "../hooks/usePageTitle";
import "./Home.css";

// Dropdown ki lists data se khud ban jati hain
const countries = [...new Set(scholarships.map((s) => s.country))].sort();
const levels = [...new Set(scholarships.map((s) => s.level))];
const fundings = [...new Set(scholarships.map((s) => s.funding))];

const cap = (text) => text.charAt(0).toUpperCase() + text.slice(1);

export default function Home() {
  usePageTitle("Scholarships");
  const [params, setParams] = useSearchParams();
  const get = (key, fallback) => params.get(key) || fallback;

  const country = get("country", "all");
  const level = get("level", "all");
  const field = get("field", "all");
  const funding = get("funding", "all");
  const sortBy = get("sort", "deadline");
  const hideClosed = get("open", "") === "1";

  // Filters live in the link, so a filtered list can be bookmarked or shared
  function update(key, value, fallback = "all") {
    const next = new URLSearchParams(params);
    if (!value || value === fallback) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  }

  // The search box keeps its own text so typing never lags; the link follows it
  const urlSearch = params.get("q") ?? "";
  const [search, setSearch] = useState(urlSearch);
  const [seenUrlSearch, setSeenUrlSearch] = useState(urlSearch);
  if (urlSearch !== seenUrlSearch) {
    setSeenUrlSearch(urlSearch);
    setSearch(urlSearch);
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isClosed = (s) => new Date(s.deadline) < today;

  const results = scholarships
    .filter((s) => {
      const text = (s.name + " " + s.provider).toLowerCase();
      return text.includes(search.trim().toLowerCase());
    })
    .filter((s) => country === "all" || s.country === country)
    .filter((s) => level === "all" || s.level === level)
    .filter((s) => matchesField(s, field))
    .filter((s) => funding === "all" || s.funding === funding)
    .filter((s) => !hideClosed || !isClosed(s))
    .sort((a, b) => {
      if (sortBy === "amount") return (b.amountPKR ?? -1) - (a.amountPKR ?? -1);
      if (sortBy === "newest") return new Date(b.addedOn) - new Date(a.addedOn);

      // Deadline: closed wali scholarships sab se neeche
      if (isClosed(a) !== isClosed(b)) return isClosed(a) ? 1 : -1;
      return new Date(a.deadline) - new Date(b.deadline);
    });

  const hasFilters =
    search !== "" ||
    country !== "all" ||
    level !== "all" ||
    field !== "all" ||
    funding !== "all" ||
    hideClosed;

  function clearAll() {
    setSearch("");
    setParams({}, { replace: true });
  }

  return (
    <>
      <h1>Find scholarships you actually qualify for</h1>
      <p className="lead">
        Showing {results.length} of {scholarships.length} scholarships, with
        deadlines and eligibility in one place.
      </p>

      <div className="filters">
        <input
          type="text"
          aria-label="Search scholarships"
          placeholder="Search by scholarship name or provider..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            update("q", e.target.value, "");
          }}
        />

        <select
          aria-label="Filter by country"
          value={country}
          onChange={(e) => update("country", e.target.value)}
        >
          <option value="all">All countries</option>
          {countries.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by level"
          value={level}
          onChange={(e) => update("level", e.target.value)}
        >
          <option value="all">All levels</option>
          {levels.map((l) => (
            <option key={l} value={l}>
              {cap(l)}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by field of study"
          value={field}
          onChange={(e) => update("field", e.target.value)}
        >
          <option value="all">All fields</option>
          {FIELDS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by funding"
          value={funding}
          onChange={(e) => update("funding", e.target.value)}
        >
          <option value="all">All funding</option>
          {fundings.map((f) => (
            <option key={f} value={f}>
              {cap(f)}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort scholarships"
          value={sortBy}
          onChange={(e) => update("sort", e.target.value, "deadline")}
        >
          <option value="deadline">Sort: Deadline (soonest)</option>
          <option value="amount">Sort: Amount (highest)</option>
          <option value="newest">Sort: Recently added</option>
        </select>

        <label className="toggle">
          <input
            type="checkbox"
            checked={hideClosed}
            onChange={(e) => update("open", e.target.checked ? "1" : "", "")}
          />
          Hide closed
        </label>

        {hasFilters && (
          <button type="button" className="clear-btn" onClick={clearAll}>
            Clear
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="empty">
          <h3>No scholarships match</h3>
          <p>Try a different word, or loosen one of the filters.</p>
          {hasFilters && (
            <button type="button" className="btn" onClick={clearAll}>
              Clear all filters
            </button>
          )}
        </div>
      ) : (
        <section className="grid">
          {results.map((s) => (
            <ScholarshipCard key={s.id} s={s} />
          ))}
        </section>
      )}
    </>
  );
}