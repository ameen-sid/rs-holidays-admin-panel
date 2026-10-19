import { useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import DashboardView from "../components/DashboardView";
import PackagesView from "../components/PackagesView";
import UpcomingTripsView from "../components/UpcomingTripsView";
import BookingsView from "../components/BookingsView";
import CouponsView from "../components/CouponsView";
import UsersView from "../components/UsersView";
import "../styles/AdminLayout.css";

function Template({ initialView = "dashboard" }) {
  // Default to "dashboard" or as initialized
  const [currentView, setCurrentView] = useState(initialView);
  const [prevInitialView, setPrevInitialView] = useState(initialView);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Synchronize when route initialView prop changes
  if (initialView !== prevInitialView) {
    setPrevInitialView(initialView);
    setCurrentView(initialView);
  }

  const isDashboardSection = currentView === "dashboard" || currentView === "admin";
  const isTripsSection = currentView === "all-trips" || currentView === "add-trip";
  const isBookingsSection = currentView === "all-bookings" || currentView === "add-booking" || currentView.includes("booking");
  const isCouponsSection = currentView === "all-coupons" || currentView === "add-coupon" || currentView.includes("coupon");
  const isUsersSection = currentView === "users" || currentView === "user-logins" || currentView.includes("user");

  return (
    <div className="admin-layout-wrapper">
      {/* Sidebar with Dashboard, Upcoming Trips, Packages, Bookings, Coupons & Users menus */}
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

        {/* Dynamic Content Area */}
        <main className="admin-content-area">
          {isDashboardSection ? (
            <DashboardView
              setCurrentView={setCurrentView}
              searchQuery={searchQuery}
            />
          ) : isUsersSection ? (
            <UsersView
              searchQuery={searchQuery}
            />
          ) : isCouponsSection ? (
            <CouponsView
              currentView={currentView}
              setCurrentView={setCurrentView}
              searchQuery={searchQuery}
            />
          ) : isBookingsSection ? (
            <BookingsView
              currentView={currentView}
              setCurrentView={setCurrentView}
              searchQuery={searchQuery}
            />
          ) : isTripsSection ? (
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
