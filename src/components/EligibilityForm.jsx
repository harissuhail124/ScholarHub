import { FIELDS } from "../data/fields";
import "./EligibilityForm.css";

export default function EligibilityForm({ profile, setProfile, errors, onSubmit }) {
  const update = (key, value) => setProfile({ ...profile, [key]: value });

  return (
    <form className="elig-form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor="level">I am applying for</label>
        <select id="level" value={profile.level} onChange={(e) => update("level", e.target.value)}>
          <option value="intermediate">Intermediate</option>
          <option value="undergraduate">Bachelor's (undergraduate)</option>
          <option value="postgraduate">Master's or higher (postgraduate)</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor="field">My field of study</label>
        <select id="field" value={profile.field ?? "any"} onChange={(e) => update("field", e.target.value)}>
          <option value="any">Any / not sure yet</option>
          {FIELDS.map((f) => (
            <option key={f.id} value={f.id}>{f.label}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="age">My age</label>
        <input
          id="age"
          type="number"
          inputMode="numeric"
          placeholder="e.g. 19"
          value={profile.age}
          onChange={(e) => update("age", e.target.value)}
          aria-invalid={Boolean(errors.age)}
        />
        {errors.age && <p className="error">{errors.age}</p>}
      </div>

      <div className="field">
        <label htmlFor="percent">My latest result (%)</label>
        <input
          id="percent"
          type="number"
          inputMode="decimal"
          step="0.1"
          placeholder="e.g. 84.5"
          value={profile.percent}
          onChange={(e) => update("percent", e.target.value)}
          aria-invalid={Boolean(errors.percent)}
        />
        <p className="hint">Matric or Inter marks for bachelor's, bachelor's result for master's.</p>
        {errors.percent && <p className="error">{errors.percent}</p>}
      </div>

      <label className="check-field">
        <input
          type="checkbox"
          checked={profile.needsSupport}
          onChange={(e) => update("needsSupport", e.target.checked)}
        />
        I need financial support to study
      </label>

      <button type="submit" className="btn">Check my eligibility</button>
    </form>
  );
}
