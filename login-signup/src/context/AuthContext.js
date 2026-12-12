import { createContext } from "react";

// Holds the logged-in user (or null for a guest)
export const AuthContext = createContext(null);
