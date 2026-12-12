import { UserDataContext } from "./UserDataContext";
import useLocalStorage from "../hooks/useLocalStorage";

// One shared copy of the saved list and statuses for the whole app.
// Each account gets its own storage keys, so two students on one browser
// never see each other's saved scholarships.
export default function UserDataProvider({ userId, children }) {
  const owner = userId ?? "guest";
  const [saved, setSaved] = useLocalStorage(`sh_saved:${owner}`, []);
  const [statusMap, setStatusMap] = useLocalStorage(`sh_status:${owner}`, {});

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
