import { useEffect } from "react";
import { Routes, Route, Outlet, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Landing from "./pages/Landing";
import Home from "./pages/Home";
import Details from "./pages/Details";
import Eligibility from "./pages/Eligibility";
import Calendar from "./pages/Calendar";
import Dashboard from "./pages/Dashboard";
import Auth from "./pages/Auth";

// Every page except the landing page sits in the normal centred container
function PageLayout() {
  return (
    <main className="container page">
      <Outlet />
    </main>
  );
}

// Start each page at the top when the route changes
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route element={<PageLayout />}>
          <Route path="/scholarships" element={<Home />} />
          <Route path="/scholarship/:id" element={<Details />} />
          <Route path="/eligibility" element={<Eligibility />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/login" element={<Auth />} />
        </Route>
      </Routes>
      <Footer />
    </>
  );
}
