import { useEffect, useState } from "react";
import scholarships from "../data/scholarships.json";
import ScholarshipCard from "../components/ScholarshipCard";
import "./Home.css";

// Dropdown ki lists data se khud ban jati hain
const countries = [...new Set(scholarships.map((s) => s.country))].sort();
const levels = [...new Set(scholarships.map((s) => s.level))];
const fundings = [...new Set(scholarships.map((s) => s.funding))];

const cap = (text) => text.charAt(0).toUpperCase() + text.slice(1);

// Link (URL) se pehli value parhna
const getParam = (key, fallback) =>
  new URLSearchParams(window.location.search).get(key) || fallback;

export default function Home() {
  const [search, setSearch] = useState(() => getParam("q", ""));
  const [country, setCountry] = useState(() => getParam("country", "all"));
  const [level, setLevel] = useState(() => getParam("level", "all"));
  const [funding, setFunding] = useState(() => getParam("funding", "all"));
  const [sortBy, setSortBy] = useState(() => getParam("sort", "deadline"));
  const [hideClosed, setHideClosed] = useState(() => getParam("open", "") === "1");

  // Filters badlein to link (URL) bhi update ho
  useEffect(() => {
    const p = new URLSearchParams();
    if (search) p.set("q", search);
    if (country !== "all") p.set("country", country);
    if (level !== "all") p.set("level", level);
    if (funding !== "all") p.set("funding", funding);
    if (sortBy !== "deadline") p.set("sort", sortBy);
    if (hideClosed) p.set("open", "1");
    const qs = p.toString();
    // Keep the #/route part, otherwise HashRouter loses the current page
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`
    );
  }, [search, country, level, funding, sortBy, hideClosed]);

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
    .filter((s) => funding === "all" || s.funding === funding)
    .filter((s) => !hideClosed || !isClosed(s))
    .sort((a, b) => {
      if (sortBy === "amount") return b.amountPKR - a.amountPKR;
      if (sortBy === "newest") return new Date(b.addedOn) - new Date(a.addedOn);

      // Deadline: closed wali scholarships sab se neeche
      if (isClosed(a) !== isClosed(b)) return isClosed(a) ? 1 : -1;
      return new Date(a.deadline) - new Date(b.deadline);
    });

  const hasFilters =
    search !== "" ||
    country !== "all" ||
    level !== "all" ||
    funding !== "all" ||
    hideClosed;

  function clearAll() {
    setSearch("");
    setCountry("all");
    setLevel("all");
    setFunding("all");
    setHideClosed(false);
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
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          aria-label="Filter by country"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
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
          onChange={(e) => setLevel(e.target.value)}
        >
          <option value="all">All levels</option>
          {levels.map((l) => (
            <option key={l} value={l}>
              {cap(l)}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by funding"
          value={funding}
          onChange={(e) => setFunding(e.target.value)}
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
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="deadline">Sort: Deadline (soonest)</option>
          <option value="amount">Sort: Amount (highest)</option>
          <option value="newest">Sort: Recently added</option>
        </select>

        <label className="toggle">
          <input
            type="checkbox"
            checked={hideClosed}
            onChange={(e) => setHideClosed(e.target.checked)}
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
          <p>No scholarships match your search. Try a different word or filter.</p>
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