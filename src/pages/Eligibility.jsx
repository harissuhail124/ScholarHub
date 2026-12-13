import { useMemo, useState } from "react";
import scholarships from "../data/scholarships.json";
import eligibility from "../data/eligibility.json";
import EligibilityForm from "../components/EligibilityForm";
import ResultCard from "../components/ResultCard";
import useLocalStorage from "../hooks/useLocalStorage";
import { checkAll, validateProfile } from "../utils/eligibility";
import { daysLeft } from "../utils/dates";
import "./Eligibility.css";

const emptyProfile = { level: "undergraduate", field: "all", age: "", percent: "", needsSupport: false };
const PAGE_SIZE = 20;

export default function Eligibility() {
  const [profile, setProfile] = useLocalStorage("sh_profile", emptyProfile);
  const [errors, setErrors] = useState({});
  const [checked, setChecked] = useState(false);
  const [onlyFull, setOnlyFull] = useState(false);
  const [hideClosed, setHideClosed] = useState(true);
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validateProfile(profile);
    setErrors(found);
    setChecked(Object.keys(found).length === 0);
    setVisibleCount(PAGE_SIZE);
  };

  const handleReset = () => {
    setProfile(emptyProfile);
    setErrors({});
    setChecked(false);
    setQuery("");
  };

  const results = useMemo(() => {
    if (!checked) return null;
    if (Object.keys(validateProfile(profile)).length > 0) return null;
    return checkAll(scholarships, eligibility, {
      level: profile.level,
      field: profile.field || "all",
      age: Number(profile.age),
      percent: Number(profile.percent),
      needsSupport: profile.needsSupport,
    });
  }, [checked, profile]);

  const filtered = useMemo(() => {
    if (!results) return null;
    const q = query.trim().toLowerCase();
    return results.filter((r) => {
      if (onlyFull && r.scholarship.funding !== "full") return false;
      if (hideClosed && daysLeft(r.scholarship.deadline) < 0) return false;
      if (q && !`${r.scholarship.name} ${r.scholarship.country} ${r.scholarship.provider}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [results, onlyFull, hideClosed, query]);

  const eligible = filtered?.filter((r) => r.overall === "eligible") ?? [];
  const almost = filtered?.filter((r) => r.overall === "almost") ?? [];
  const notEligible = filtered?.filter((r) => r.overall === "not-eligible") ?? [];

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Am I eligible?</h1>
          <p className="lead">
            Tell us your degree level, study field, age, and latest score. We match you across{" "}
            {scholarships.length} scholarships and show what you are close to qualifying for.
          </p>
        </div>
      </div>

      <div className="elig-layout">
        <div className="elig-sidebar">
          <EligibilityForm
            profile={profile}
            setProfile={setProfile}
            errors={errors}
            onSubmit={handleSubmit}
          />
          {checked && (
            <button type="button" className="btn btn-outline elig-reset" onClick={handleReset}>
              Reset form
            </button>
          )}
        </div>

        <section className="elig-results" aria-live="polite">
          {!filtered ? (
            <div className="empty">
              <h3>Your personalized match list appears here</h3>
              <p>Fill in your profile on the left and click “Check my eligibility”.</p>
            </div>
          ) : (
            <>
              <div className="elig-kpis">
                <div className="elig-kpi ok">
                  <strong>{eligible.length}</strong>
                  <span>You qualify</span>
                </div>
                <div className="elig-kpi near">
                  <strong>{almost.length}</strong>
                  <span>Almost there</span>
                </div>
                <div className="elig-kpi no">
                  <strong>{notEligible.length}</strong>
                  <span>Not eligible</span>
                </div>
              </div>

              <div className="elig-toolbar">
                <input
                  type="search"
                  aria-label="Search matched scholarships"
                  placeholder="Filter matches by name or country..."
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                />
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={onlyFull}
                    onChange={(e) => setOnlyFull(e.target.checked)}
                  />
                  Fully funded
                </label>
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={hideClosed}
                    onChange={(e) => setHideClosed(e.target.checked)}
                  />
                  Hide closed
                </label>
              </div>

              <p className="disclaimer">
                Checks use simplified academic and field rules assuming Pakistani or international eligibility.
                Always verify final requirements on the official scholarship portal.
              </p>

              {eligible.length > 0 && (
                <>
                  <h2>You qualify ({eligible.length})</h2>
                  <div className="result-list">
                    {eligible.slice(0, visibleCount).map((r) => (
                      <ResultCard key={r.id} result={r} />
                    ))}
                  </div>
                  {eligible.length > visibleCount && (
                    <div className="load-more-wrap">
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                      >
                        Show more eligible ({eligible.length - visibleCount} remaining)
                      </button>
                    </div>
                  )}
                </>
              )}

              {almost.length > 0 && (
                <>
                  <h2 className="mt-section">Almost there ({almost.length})</h2>
                  <div className="result-list">
                    {almost.slice(0, 20).map((r) => <ResultCard key={r.id} result={r} />)}
                  </div>
                </>
              )}

              {notEligible.length > 0 && (
                <details className="not-eligible">
                  <summary>Not eligible ({notEligible.length})</summary>
                  <div className="result-list">
                    {notEligible.slice(0, 30).map((r) => <ResultCard key={r.id} result={r} />)}
                    {notEligible.length > 30 && (
                      <p className="muted">Showing first 30 of {notEligible.length} non-matching scholarships.</p>
                    )}
                  </div>
                </details>
              )}
            </>
          )}
        </section>
      </div>
    </>
  );
}
