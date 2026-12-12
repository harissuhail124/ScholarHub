export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// The week starts on Monday
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const pad = (n) => String(n).padStart(2, "0");

// month is 0-based (0 = January). Returns a key like "2027-01-15"
export const toKey = (year, month, day) => `${year}-${pad(month + 1)}-${pad(day)}`;

export function todayKey() {
  const t = new Date();
  return toKey(t.getFullYear(), t.getMonth(), t.getDate());
}

// Returns a flat list of cells for the month grid.
// null = empty cell before the 1st or after the last day.
export function buildMonthGrid(year, month) {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7; // Monday = 0 ... Sunday = 6
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, key: toKey(year, month, d) });
  }
  while (cells.length % 7 !== 0) cells.push(null);

  return cells;
}
