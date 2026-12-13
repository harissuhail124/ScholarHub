import useUserData from "../context/useUserData";
import useAuth from "../context/useAuth";
import { useToast } from "../context/useToast";
import { STATUSES } from "../utils/status";
import "./StatusSelect.css";

export default function StatusSelect({ id }) {
  const { getStatus, setStatus } = useUserData();
  const { user } = useAuth();
  const { showToast } = useToast();

  if (!user) return null;

  const value = getStatus(id);

  return (
    <label className="status-select">
      <span className="status-label">Application status</span>
      <select
        className={`status-${value}`}
        value={value}
        onChange={(e) => {
          const next = e.target.value;
          setStatus(id, next);
          const label = STATUSES.find((s) => s.value === next)?.label || next;
          showToast(`Status updated: ${label}`);
        }}
      >
        {STATUSES.map((st) => (
          <option key={st.value} value={st.value}>{st.label}</option>
        ))}
      </select>
    </label>
  );
}
