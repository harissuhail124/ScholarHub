import { useState } from "react";
import { AuthContext } from "./AuthContext";
import {
  createAccount,
  authenticate,
  loginDemoAccount,
  getSessionUser,
  setSession,
  clearSession,
} from "../utils/auth";

export default function AuthProvider({ children }) {
  // Restore the session after a page refresh
  const [user, setUser] = useState(getSessionUser);

  const signUp = async (details) => {
    const created = await createAccount(details);
    setSession(created.id);
    setUser(created);
  };

  const logIn = async (details) => {
    const found = await authenticate(details);
    setSession(found.id);
    setUser(found);
  };

  const logInDemo = async () => {
    const demo = await loginDemoAccount();
    setSession(demo.id);
    setUser(demo);
  };

  const logOut = () => {
    clearSession();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, signUp, logIn, logInDemo, logOut }}>
      {children}
    </AuthContext.Provider>
  );
}
