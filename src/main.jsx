import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App.jsx";
import UserDataProvider from "./context/UserDataProvider.jsx";
import "./styles/tokens.css";
import "./styles/base.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <HashRouter>
      <UserDataProvider>
        <App />
      </UserDataProvider>
    </HashRouter>
  </StrictMode>
);
