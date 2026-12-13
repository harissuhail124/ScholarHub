import { useEffect } from "react";

// Sets the browser tab title, e.g. "Calendar | ScholarHub"
export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title
      ? `${title} | ScholarHub`
      : "ScholarHub | Find scholarships you actually qualify for";
  }, [title]);
}
