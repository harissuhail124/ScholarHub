import { ANY, fieldsText } from "../data/fields";

// How many percentage points short still counts as "almost there"
const NEAR_PERCENT_GAP = 5;

const pass = (label, message) => ({ status: "pass", label, message });
const near = (label, message) => ({ status: "near", label, message });
const fail = (label, message) => ({ status: "fail", label, message });

// Check one scholarship against one student profile.
// Returns { overall: "eligible" | "almost" | "not-eligible", checks: [...] }
export function checkScholarship(s, extra, p) {
  const checks = [];

  // 1. Level (hard rule: cannot be fixed)
  checks.push(
    s.level === p.level
      ? pass("Level", `Open to ${s.level} applicants`)
      : fail("Level", `Open to ${s.level} applicants only`)
  );

  // 2. Field of study (hard rule). "any" on the student's side skips the check.
  if (p.field && p.field !== ANY) {
    const openToAll = s.fields?.includes(ANY);
    const matches = openToAll || s.fields?.includes(p.field);
    checks.push(
      matches
        ? pass("Field", openToAll ? "Open to all fields" : `Open to your field (${fieldsText(s, 4)})`)
        : fail("Field", `Only for ${fieldsText(s, 4)}`)
    );
  }

  // 3. Extra rules for this scholarship
  (extra?.rules ?? []).forEach((rule) => {
    if (rule.type === "maxAge") {
      checks.push(
        p.age <= rule.value
          ? pass("Age", `Age limit is ${rule.value} and you are ${p.age}`)
          : fail("Age", `Age limit is ${rule.value} (you are ${p.age})`)
      );
    }

    if (rule.type === "minPercent") {
      const gap = +(rule.value - p.percent).toFixed(1);
      if (gap <= 0) {
        checks.push(pass("Result", `Minimum ${rule.value}% and you have ${p.percent}%`));
      } else if (gap <= NEAR_PERCENT_GAP) {
        checks.push(near("Result", `You need ${gap} more percentage point${gap === 1 ? "" : "s"} (minimum ${rule.value}%)`));
      } else {
        checks.push(fail("Result", `Minimum ${rule.value}% required (you have ${p.percent}%)`));
      }
    }

    if (rule.type === "needsSupport") {
      checks.push(
        p.needsSupport
          ? pass("Financial need", "You need financial support")
          : fail("Financial need", "Only for students with financial need")
      );
    }
  });

  const hasFail = checks.some((c) => c.status === "fail");
  const hasNear = checks.some((c) => c.status === "near");
  const overall = hasFail ? "not-eligible" : hasNear ? "almost" : "eligible";

  return { id: s.id, overall, checks };
}

// Check every scholarship and return the results in one list
export function checkAll(scholarships, details, profile) {
  return scholarships.map((s) => ({
    scholarship: s,
    note: details[s.id]?.note ?? "",
    ...checkScholarship(s, details[s.id], profile),
  }));
}

// Validate the form. Returns an object of error messages (empty = valid)
export function validateProfile(p) {
  const errors = {};
  const age = Number(p.age);
  const percent = Number(p.percent);

  if (p.age === "" || !Number.isFinite(age) || age < 14 || age > 60) {
    errors.age = "Enter your age (14 to 60)";
  }
  if (p.percent === "" || !Number.isFinite(percent) || percent < 0 || percent > 100) {
    errors.percent = "Enter your result as a percentage (0 to 100)";
  }
  return errors;
}
