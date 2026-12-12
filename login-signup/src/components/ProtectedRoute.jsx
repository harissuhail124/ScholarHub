import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../context/useAuth";

// Guests are sent to the login page, then returned here after logging in
export default function ProtectedRoute({ children, message }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname, message }} />;
  }
  return children;
}
