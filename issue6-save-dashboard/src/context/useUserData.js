import { useContext } from "react";
import { UserDataContext } from "./UserDataContext";

export default function useUserData() {
  const ctx = useContext(UserDataContext);
  if (!ctx) throw new Error("useUserData must be used inside UserDataProvider");
  return ctx;
}
