import useUserData from "../context/useUserData";
import useAuth from "../context/useAuth";
import { STATUSES } from "../utils/status";
import "./StatusSelect.css";

export default function StatusSelect({ id }) {
  const { getStatus, setStatus } = useUserData();
  const { user } = useAuth();

  // Tracking applications is for logged-in students only
  if (!user) return null;

  const value = getStatus(id);

  return (
    <label className="status-select">
      <span className="status-label">Application status</span>
      <select
        className={`status-${value}`}
        value={value}
        onChange={(e) => setStatus(id, e.target.value)}
      >
        {STATUSES.map((st) => (
          <option key={st.value} value={st.value}>{st.label}</option>
        ))}
      </select>
    </label>
  );
}
