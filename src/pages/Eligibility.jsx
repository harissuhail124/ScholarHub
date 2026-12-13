import usePageTitle from "../hooks/usePageTitle";
import { useMemo, useState } from "react";
import scholarships from "../data/scholarships.json";
import eligibility from "../data/eligibility.json";
import EligibilityForm from "../components/EligibilityForm";
import ResultCard from "../components/ResultCard";
import useLocalStorage from "../hooks/useLocalStorage";
import { checkAll, validateProfile } from "../utils/eligibility";
import "./Eligibility.css";

const emptyProfile = { level: "undergraduate", field: "any", age: "", percent: "", needsSupport: false };

export default function Eligibility() {
  usePageTitle("Am I eligible?");
  const [profile, setProfile] = useLocalStorage("sh_profile", emptyProfile);
  const [errors, setErrors] = useState({});
  const [checked, setChecked] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validateProfile(profile);
    setErrors(found);
    setChecked(Object.keys(found).length === 0);
  };

  // After the first check, the results update as the student edits the form
  const results = useMemo(() => {
    if (!checked) return null;
    if (Object.keys(validateProfile(profile)).length > 0) return null;
    return checkAll(scholarships, eligibility, {
      level: profile.level,
      field: profile.field ?? "any",
      age: Number(profile.age),
      percent: Number(profile.percent),
      needsSupport: profile.needsSupport,
    });
  }, [checked, profile]);

  const eligible = results?.filter((r) => r.overall === "eligible") ?? [];
  const almost = results?.filter((r) => r.overall === "almost") ?? [];
  const notEligible = results?.filter((r) => r.overall === "not-eligible") ?? [];

  return (
    <>
      <h1>Am I eligible?</h1>
      <p className="lead">
        Tell us a little about yourself. We show what you qualify for, and how close you are to the rest.
      </p>

      <div className="elig-layout">
        <EligibilityForm
          profile={profile}
          setProfile={setProfile}
          errors={errors}
          onSubmit={handleSubmit}
        />

        <section className="elig-results" aria-live="polite">
          {!results ? (
            <div className="empty">
              <h3>Your results will appear here</h3>
              <p>Fill in the form and press the button.</p>
            </div>
          ) : (
            <>
              <p className="summary-line">
                <strong>{eligible.length}</strong> eligible ·{" "}
                <strong>{almost.length}</strong> almost there ·{" "}
                <strong>{notEligible.length}</strong> not eligible
              </p>
              <p className="disclaimer">
                These checks use simplified rules. Always confirm on the official page before applying.
                We assume you are a Pakistani citizen.
              </p>

              {eligible.length > 0 && (
                <>
                  <h2>You qualify</h2>
                  <div className="result-list">
                    {eligible.map((r) => <ResultCard key={r.id} result={r} />)}
                  </div>
                </>
              )}

              {almost.length > 0 && (
                <>
                  <h2>Almost there</h2>
                  <div className="result-list">
                    {almost.map((r) => <ResultCard key={r.id} result={r} />)}
                  </div>
                </>
              )}

              {notEligible.length > 0 && (
                <details className="not-eligible">
                  <summary>Not eligible ({notEligible.length})</summary>
                  <div className="result-list">
                    {notEligible.map((r) => <ResultCard key={r.id} result={r} />)}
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
