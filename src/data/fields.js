// Fields of study used by the filter, the eligibility checker and the cards.
// A scholarship's `fields` is a list of these ids, or ["any"] when it is open to every field.
export const ANY = "any";

export const FIELDS = [
  { id: "it", label: "Computer Science & IT" },
  { id: "engineering", label: "Engineering & Technology" },
  { id: "health", label: "Medicine & Health" },
  { id: "business", label: "Business & Economics" },
  { id: "sciences", label: "Natural Sciences" },
  { id: "social", label: "Social Sciences" },
  { id: "arts", label: "Arts & Humanities" },
  { id: "education", label: "Education" },
  { id: "law", label: "Law" },
  { id: "agriculture", label: "Agriculture & Environment" },
];

export const fieldLabel = (id) =>
  id === ANY ? "All fields" : FIELDS.find((f) => f.id === id)?.label ?? id;

// Short text for cards, e.g. "Medicine & Health" or "Engineering & Technology, Law"
export function fieldsText(s, max = 2) {
  if (!s.fields || s.fields.includes(ANY)) return "All fields";
  const names = s.fields.map(fieldLabel);
  return names.length > max ? `${names.slice(0, max).join(", ")} +${names.length - max}` : names.join(", ");
}

// "all" means no filter. Scholarships open to any field match every choice.
export const matchesField = (s, id) =>
  id === "all" || !s.fields || s.fields.includes(ANY) || s.fields.includes(id);
