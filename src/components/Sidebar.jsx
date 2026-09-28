import { useState } from "react";
import "../styles/Sidebar.css";

export function Sidebar({
  currentView,
  setCurrentView,
  isSidebarCollapsed,
  setIsSidebarCollapsed,
}) {
  const [isPackagesOpen, setIsPackagesOpen] = useState(
    currentView.includes("package")
  );
  const [isTripsOpen, setIsTripsOpen] = useState(
    currentView.includes("trip") || !currentView.includes("package")
  );

  const isPackagesActive = currentView === "all-packages" || currentView === "add-package";
  const isTripsActive = currentView === "all-trips" || currentView === "add-trip";

  const handleToggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  const handlePackagesClick = () => {
    if (isSidebarCollapsed) {
      setIsSidebarCollapsed(false);
      setIsPackagesOpen(true);
    } else {
      setIsPackagesOpen(!isPackagesOpen);
    }
  };

  const handleTripsClick = () => {
    if (isSidebarCollapsed) {
      setIsSidebarCollapsed(false);
      setIsTripsOpen(true);
    } else {
      setIsTripsOpen(!isTripsOpen);
    }
  };

  return (
    <aside className={`app-sidebar ${isSidebarCollapsed ? "collapsed" : ""}`}>
      {/* Top Header & Logo with Toggle Button on the right */}
      <div className="sidebar-header">
        <div className="sidebar-brand-box">
          <img
            src="/images/RS-logo.png"
            alt="RS Holidays"
            className="sidebar-logo-img"
            onError={(e) => {
              e.target.style.display = "none";
            }}
          />
        </div>

        {/* Toggle button on the right side of RS logo */}
        <button
          type="button"
          className="sidebar-toggle-btn"
          onClick={handleToggleSidebar}
          title={isSidebarCollapsed ? "Open sidebar" : "Close sidebar"}
          aria-label={isSidebarCollapsed ? "Open sidebar" : "Close sidebar"}
        >
          <i
            className={`bi ${
              isSidebarCollapsed ? "bi-text-indent-left" : "bi-text-indent-right"
            }`}
          />
        </button>
      </div>

      {/* Nav Menu */}
      <div className="sidebar-nav-container">
        {!isSidebarCollapsed && (
          <div className="nav-section-title">Navigation</div>
        )}
        <ul className="sidebar-nav-list">
          {/* 1. UPCOMING TRIPS / DEPARTURES */}
          <li>
            <button
              type="button"
              className={`sidebar-item-btn ${isTripsActive ? "active-primary" : ""}`}
              onClick={handleTripsClick}
              aria-expanded={isTripsOpen}
              title="Upcoming Trips & Departures"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-calendar2-week sidebar-icon" />
                {!isSidebarCollapsed && <span>Upcoming Trips</span>}
              </div>
              {!isSidebarCollapsed && (
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <i
                    className={`bi bi-chevron-down sidebar-chevron ${
                      isTripsOpen ? "rotate-chevron" : ""
                    }`}
                    style={{
                      transform: isTripsOpen ? "rotate(180deg)" : "rotate(0deg)",
                    }}
                  />
                </div>
              )}
            </button>

            {/* Submenu: All Departures & Schedule New Trip */}
            {!isSidebarCollapsed && isTripsOpen && (
              <ul className="sidebar-submenu">
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${
                      currentView === "all-trips" ? "active-subitem" : ""
                    }`}
                    onClick={() => setCurrentView("all-trips")}
                  >
                    {currentView === "all-trips" && (
                      <span className="active-dot-indicator" />
                    )}
                    <span>All Departures</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${
                      currentView === "add-trip" ? "active-subitem" : ""
                    }`}
                    onClick={() => setCurrentView("add-trip")}
                  >
                    {currentView === "add-trip" && (
                      <span className="active-dot-indicator" />
                    )}
                    <span>Schedule Trip</span>
                  </button>
                </li>
              </ul>
            )}
          </li>

          {/* 2. TOUR PACKAGES (CATALOG PRODUCT) */}
          <li style={{ marginTop: "4px" }}>
            <button
              type="button"
              className={`sidebar-item-btn ${isPackagesActive ? "active-primary" : ""}`}
              onClick={handlePackagesClick}
              aria-expanded={isPackagesOpen}
              title="Tour Packages"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-map sidebar-icon" />
                {!isSidebarCollapsed && <span>Packages</span>}
              </div>
              {!isSidebarCollapsed && (
                <i
                  className={`bi bi-chevron-down sidebar-chevron ${
                    isPackagesOpen ? "rotate-chevron" : ""
                  }`}
                  style={{
                    transform: isPackagesOpen ? "rotate(180deg)" : "rotate(0deg)",
                  }}
                />
              )}
            </button>

            {/* Submenu: All Packages & Add Package */}
            {!isSidebarCollapsed && isPackagesOpen && (
              <ul className="sidebar-submenu">
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${
                      currentView === "all-packages" ? "active-subitem" : ""
                    }`}
                    onClick={() => setCurrentView("all-packages")}
                  >
                    {currentView === "all-packages" && (
                      <span className="active-dot-indicator" />
                    )}
                    <span>All Packages</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${
                      currentView === "add-package" ? "active-subitem" : ""
                    }`}
                    onClick={() => setCurrentView("add-package")}
                  >
                    {currentView === "add-package" && (
                      <span className="active-dot-indicator" />
                    )}
                    <span>Add Package</span>
                  </button>
                </li>
              </ul>
            )}
          </li>
        </ul>
      </div>

      {/* Bottom Brand Wave Graphic and Copyright (visible when not collapsed) */}
      {!isSidebarCollapsed && (
        <div className="sidebar-footer-wrapper">
          <div className="sidebar-deco-graphic">
            <div className="deco-wave-blue" />
            <div className="deco-wave-red" />
            <div className="deco-airplane">
              <i className="bi bi-airplane-fill" />
            </div>
          </div>
          <p className="sidebar-copyright-text">
            <strong>© 2026 RS Holidays</strong>
            All Rights Reserved.
          </p>
        </div>
      )}
    </aside>
  );
}

export default Sidebar;