export const FIELD_OPTIONS = [
  "IT & Computer Science",
  "Medical & Health Sciences",
  "Engineering",
  "Business & Economics",
  "Natural Sciences & Math",
  "Arts & Humanities",
  "Law, Policy & Social Sciences",
];

export function matchesField(scholarship, selectedField) {
  if (!selectedField || selectedField === "all") return true;
  const fields = scholarship.fields ?? ["All Fields"];
  return fields.includes(selectedField) || fields.includes("All Fields");
}
