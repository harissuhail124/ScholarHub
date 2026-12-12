import { pad } from "./calendar";

// Escape characters that have a special meaning in .ics text
const escapeText = (text) =>
  String(text)
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");

const icsDate = (key) => key.replaceAll("-", "");

// All-day events end on the following day
function nextDay(key) {
  const [y, m, d] = key.split("-").map(Number);
  const next = new Date(y, m - 1, d + 1);
  return `${next.getFullYear()}${pad(next.getMonth() + 1)}${pad(next.getDate())}`;
}

// Build the text of a calendar file from a list of scholarships
export function buildIcs(list) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ScholarHub//Scholarship Deadlines//EN",
    "CALSCALE:GREGORIAN",
    "X-WR-CALNAME:ScholarHub deadlines",
  ];

  list.forEach((s) => {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${s.id}@scholarhub`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${icsDate(s.deadline)}`,
      `DTEND;VALUE=DATE:${nextDay(s.deadline)}`,
      `SUMMARY:${escapeText(`Deadline: ${s.name}`)}`,
      `DESCRIPTION:${escapeText(`${s.provider} (${s.country}). Confirm the date on the official page: ${s.link}`)}`,
      `URL:${s.link}`,
      // Reminders: one week and one day before
      "BEGIN:VALARM",
      "TRIGGER:-P7D",
      "ACTION:DISPLAY",
      "DESCRIPTION:One week left",
      "END:VALARM",
      "BEGIN:VALARM",
      "TRIGGER:-P1D",
      "ACTION:DISPLAY",
      "DESCRIPTION:One day left",
      "END:VALARM",
      "END:VEVENT"
    );
  });

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

// Offer the file to the browser as a download
export function downloadIcs(list, filename = "scholarhub-deadlines.ics") {
  const blob = new Blob([buildIcs(list)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
