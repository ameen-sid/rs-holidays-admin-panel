import { useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import PackagesView from "../components/PackagesView";
import UpcomingTripsView from "../components/UpcomingTripsView";
import "../styles/AdminLayout.css";

function Template({ initialView = "all-trips" }) {
  // Default to "all-trips" to highlight upcoming trips page, or as initialized
  const [currentView, setCurrentView] = useState(initialView);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const isTripsSection = currentView === "all-trips" || currentView === "add-trip";

  return (
    <div className="admin-layout-wrapper">
      {/* Sidebar with Upcoming Trips & Packages menus */}
      <Sidebar
        currentView={currentView}
        setCurrentView={setCurrentView}
        isSidebarCollapsed={isSidebarCollapsed}
        setIsSidebarCollapsed={setIsSidebarCollapsed}
      />

      {/* Main Admin Section */}
      <div className={`admin-main-container ${isSidebarCollapsed ? "sidebar-collapsed" : ""}`}>
        {/* Top Navbar */}
        <Navbar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        {/* Dynamic Content Area: Upcoming Trips OR Tour Packages */}
        <main className="admin-content-area">
          {isTripsSection ? (
            <UpcomingTripsView
              currentView={currentView}
              setCurrentView={setCurrentView}
              searchQuery={searchQuery}
            />
          ) : (
            <PackagesView
              currentView={currentView}
              setCurrentView={setCurrentView}
              searchQuery={searchQuery}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default Template;
