import { daysLeft, deadlineStatus } from "../utils/dates";
import "./Countdown.css";

export default function Countdown({ deadline }) {
  const days = daysLeft(deadline);
  const status = deadlineStatus(days);

  let text;
  if (status === "expired") text = "Closed";
  else if (days === 0) text = "Last day today";
  else if (status === "soon") text = `Closing soon · ${days} day${days === 1 ? "" : "s"} left`;
  else text = `${days} days left`;

  return <span className={`countdown ${status}`}>{text}</span>;
}
