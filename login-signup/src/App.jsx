import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Details from "./pages/Details";
import Eligibility from "./pages/Eligibility";
import Calendar from "./pages/Calendar";
import Dashboard from "./pages/Dashboard";
import Auth from "./pages/Auth";

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/scholarship/:id" element={<Details />} />
          <Route path="/eligibility" element={<Eligibility />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute message="Log in to see your dashboard">
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<Auth />} />
        </Routes>
      </main>
    </>
  );
}
