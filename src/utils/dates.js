// Days from today until the deadline (negative = already passed)
export function daysLeft(deadline) {
  const [y, m, d] = deadline.split("-").map(Number);
  const end = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((end - today) / 86400000);
}

export function deadlineStatus(days) {
  if (days < 0) return "expired";
  if (days <= 14) return "soon";
  return "open";
}

export function formatDate(deadline) {
  const [y, m, d] = deadline.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
