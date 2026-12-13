// Some scholarships (tuition waivers) have no fixed amount, so they carry an
// `amountLabel` instead, e.g. "Tuition fees only".
export function formatAmount(s) {
  if (s.amount == null) return s.amountLabel ?? "See official page";
  return `${s.currency} ${s.amount.toLocaleString("en-US")}`;
}
