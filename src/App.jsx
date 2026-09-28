import "./App.css";
import Template from "./pages/Template";
import { LoginPage } from "./pages/LoginPage";
import { UpcomingTripsPage } from "./pages/UpcomingTripsPage";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

function App() {
  return (
    <div className="container-fluid g-0">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/admin" element={<Template initialView="all-trips" />} />
          <Route path="/admin/trips" element={<UpcomingTripsPage />} />
          <Route path="/admin/schedule-trip" element={<Template initialView="add-trip" />} />
          <Route path="/admin/packages" element={<Template initialView="all-packages" />} />
          <Route path="/admin/add-package" element={<Template initialView="add-package" />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
