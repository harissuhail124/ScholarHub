import { daysLeft, deadlineStatus, countdownText, formatDate } from "../utils/dates";
import "./Countdown.css";

export default function Countdown({ deadline }) {
  if (!deadline) return null;

  const days = daysLeft(deadline);
  const status = deadlineStatus(days);
  const { label, detail } = countdownText(days);

  return (
    <span className={`countdown ${status}`} title={`Deadline: ${formatDate(deadline)}`}>
      <span className="countdown-label">{label}</span>
      <span className="countdown-detail"> · {detail}</span>
    </span>
  );
}
