import { UserDataContext } from "./UserDataContext";
import useLocalStorage from "../hooks/useLocalStorage";

// One shared copy of the saved list and statuses for the whole app.
// (If every card kept its own copy, saving one would overwrite another.)
export default function UserDataProvider({ children }) {
  const [saved, setSaved] = useLocalStorage("sh_saved", []);
  const [statusMap, setStatusMap] = useLocalStorage("sh_status", {});

  const isSaved = (id) => saved.includes(id);

  const toggleSave = (id) =>
    setSaved((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const getStatus = (id) => statusMap[id] ?? "not-started";

  const setStatus = (id, value) =>
    setStatusMap((prev) => ({ ...prev, [id]: value }));

  return (
    <UserDataContext.Provider value={{ saved, isSaved, toggleSave, getStatus, setStatus }}>
      {children}
    </UserDataContext.Provider>
  );
}
