import { useState, useEffect } from "react";

// Like useState, but the value is also saved in the browser (localStorage)
export default function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch {
      return initial; // storage blocked or data broken: start fresh
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore: the page still works without saving
    }
  }, [key, value]);

  return [value, setValue];
}
