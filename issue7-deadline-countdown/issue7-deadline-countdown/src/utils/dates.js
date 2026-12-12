// Days from today until the deadline (negative = already passed)
export function daysLeft(deadline) {
  const [y, m, d] = deadline.split("-").map(Number);
  const end = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((end - today) / 86400000);
}

// A deadline this many days away (or fewer) counts as "closing soon"
export const CLOSING_SOON_DAYS = 14;

export function deadlineStatus(days) {
  if (days < 0) return "expired";
  if (days <= CLOSING_SOON_DAYS) return "soon";
  return "open";
}

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

// Label + detail shown in the countdown badge, e.g.
// { label: "Closing soon", detail: "3 days left" }
export function countdownText(days) {
  const status = deadlineStatus(days);
  if (status === "expired") {
    const ago = -days;
    return {
      label: "Closed",
      detail: ago === 1 ? "yesterday" : `${plural(ago, "day")} ago`,
    };
  }
  if (days === 0) return { label: "Closing soon", detail: "last day today" };
  if (status === "soon") return { label: "Closing soon", detail: `${plural(days, "day")} left` };
  return { label: "Open", detail: `${plural(days, "day")} left` };
}

export function formatDate(deadline) {
  const [y, m, d] = deadline.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
