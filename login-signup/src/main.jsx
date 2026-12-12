import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App.jsx";
import AuthProvider from "./context/AuthProvider.jsx";
import UserDataBoundary from "./context/UserDataBoundary.jsx";
import "./styles/tokens.css";
import "./styles/base.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <HashRouter>
      <AuthProvider>
        <UserDataBoundary>
          <App />
        </UserDataBoundary>
      </AuthProvider>
    </HashRouter>
  </StrictMode>
);
