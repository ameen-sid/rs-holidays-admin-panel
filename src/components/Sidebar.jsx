import { useState } from "react";
import "../styles/Sidebar.css";

export function Sidebar({
  currentView,
  setCurrentView,
  isSidebarCollapsed,
  setIsSidebarCollapsed,
}) {
  const [isPackagesOpen, setIsPackagesOpen] = useState(currentView.includes("package"));
  const [isBookingsOpen, setIsBookingsOpen] = useState(currentView.includes("booking"));
  const [isBlogsOpen, setIsBlogsOpen] = useState(currentView.includes("blog"));
  const [isCouponsOpen, setIsCouponsOpen] = useState(currentView.includes("coupon"));

  const isDashboardActive = currentView === "dashboard" || currentView === "admin";
  const isPackagesActive  = currentView === "all-packages" || currentView === "add-package";
  const isBookingsActive  = currentView === "all-bookings" || currentView === "add-booking" || currentView.includes("booking");
  const isBlogsActive     = currentView === "all-blogs" || currentView === "add-blog" || currentView.includes("blog");
  const isCouponsActive   = currentView === "all-coupons" || currentView === "add-coupon" || currentView.includes("coupon");
  const isUsersActive     = currentView === "users" || currentView === "user-logins" || currentView.includes("user");

  const handleToggleSidebar = () => setIsSidebarCollapsed(!isSidebarCollapsed);

  const handlePackagesClick = () => {
    if (isSidebarCollapsed) { setIsSidebarCollapsed(false); setIsPackagesOpen(true); }
    else { setIsPackagesOpen(!isPackagesOpen); }
  };

  const handleBookingsClick = () => {
    if (isSidebarCollapsed) { setIsSidebarCollapsed(false); setIsBookingsOpen(true); }
    else { setIsBookingsOpen(!isBookingsOpen); }
  };

  const handleBlogsClick = () => {
    if (isSidebarCollapsed) { setIsSidebarCollapsed(false); setIsBlogsOpen(true); }
    else { setIsBlogsOpen(!isBlogsOpen); }
  };

  const handleCouponsClick = () => {
    if (isSidebarCollapsed) { setIsSidebarCollapsed(false); setIsCouponsOpen(true); }
    else { setIsCouponsOpen(!isCouponsOpen); }
  };

  return (
    <aside className={`app-sidebar ${isSidebarCollapsed ? "collapsed" : ""}`}>
      {/* Top Header & Logo */}
      <div className="sidebar-header">
        <div className="sidebar-brand-box">
          <img
            src="/images/RS-logo.png"
            alt="RS Holidays"
            className="sidebar-logo-img"
            onError={(e) => { e.target.style.display = "none"; }}
          />
        </div>
        <button
          type="button"
          className="sidebar-toggle-btn"
          onClick={handleToggleSidebar}
          title={isSidebarCollapsed ? "Open sidebar" : "Close sidebar"}
          aria-label={isSidebarCollapsed ? "Open sidebar" : "Close sidebar"}
        >
          <i className={`bi ${isSidebarCollapsed ? "bi-text-indent-left" : "bi-text-indent-right"}`} />
        </button>
      </div>

      {/* Nav Menu */}
      <div className="sidebar-nav-container">
        {!isSidebarCollapsed && <div className="nav-section-title">Navigation</div>}
        <ul className="sidebar-nav-list">

          {/* 1. DASHBOARD */}
          <li>
            <button
              type="button"
              className={`sidebar-item-btn ${isDashboardActive ? "active-primary" : ""}`}
              onClick={() => setCurrentView("dashboard")}
              title="Executive Dashboard"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-grid-1x2-fill sidebar-icon" />
                {!isSidebarCollapsed && <span>Dashboard</span>}
              </div>
            </button>
          </li>

          {/* 2. TOUR PACKAGES */}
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
                {!isSidebarCollapsed && <span>Tour Packages</span>}
              </div>
              {!isSidebarCollapsed && (
                <i
                  className="bi bi-chevron-down sidebar-chevron"
                  style={{ transform: isPackagesOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                />
              )}
            </button>
            {!isSidebarCollapsed && isPackagesOpen && (
              <ul className="sidebar-submenu">
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "all-packages" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("all-packages")}
                  >
                    {currentView === "all-packages" && <span className="active-dot-indicator" />}
                    <span>All Packages</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "add-package" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("add-package")}
                  >
                    {currentView === "add-package" && <span className="active-dot-indicator" />}
                    <span>Add New Package</span>
                  </button>
                </li>
              </ul>
            )}
          </li>

          {/* 3. PACKAGE BOOKINGS */}
          <li style={{ marginTop: "4px" }}>
            <button
              type="button"
              className={`sidebar-item-btn ${isBookingsActive ? "active-primary" : ""}`}
              onClick={handleBookingsClick}
              aria-expanded={isBookingsOpen}
              title="Package Bookings & Departures"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-ticket-perforated sidebar-icon" />
                {!isSidebarCollapsed && <span>Bookings & Trips</span>}
              </div>
              {!isSidebarCollapsed && (
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <i
                    className="bi bi-chevron-down sidebar-chevron"
                    style={{ transform: isBookingsOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                  />
                </div>
              )}
            </button>
            {!isSidebarCollapsed && isBookingsOpen && (
              <ul className="sidebar-submenu">
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "all-bookings" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("all-bookings")}
                  >
                    {currentView === "all-bookings" && <span className="active-dot-indicator" />}
                    <span>All Bookings</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "add-booking" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("add-booking")}
                  >
                    {currentView === "add-booking" && <span className="active-dot-indicator" />}
                    <span>Schedule Booking Trip</span>
                  </button>
                </li>
              </ul>
            )}
          </li>

          {/* 4. BLOG POSTS */}
          <li style={{ marginTop: "4px" }}>
            <button
              type="button"
              className={`sidebar-item-btn ${isBlogsActive ? "active-primary" : ""}`}
              onClick={handleBlogsClick}
              aria-expanded={isBlogsOpen}
              title="Blog Posts"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-journal-text sidebar-icon" />
                {!isSidebarCollapsed && <span>Blog Posts</span>}
              </div>
              {!isSidebarCollapsed && (
                <i
                  className="bi bi-chevron-down sidebar-chevron"
                  style={{ transform: isBlogsOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                />
              )}
            </button>
            {!isSidebarCollapsed && isBlogsOpen && (
              <ul className="sidebar-submenu">
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "all-blogs" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("all-blogs")}
                  >
                    {currentView === "all-blogs" && <span className="active-dot-indicator" />}
                    <span>All Blog Posts</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "add-blog" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("add-blog")}
                  >
                    {currentView === "add-blog" && <span className="active-dot-indicator" />}
                    <span>Write New Blog Post</span>
                  </button>
                </li>
              </ul>
            )}
          </li>

          {/* 5. COUPONS & OFFERS */}
          <li style={{ marginTop: "4px" }}>
            <button
              type="button"
              className={`sidebar-item-btn ${isCouponsActive ? "active-primary" : ""}`}
              onClick={handleCouponsClick}
              aria-expanded={isCouponsOpen}
              title="Coupons & Offers"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-tag-fill sidebar-icon" />
                {!isSidebarCollapsed && <span>Coupons & Offers</span>}
              </div>
              {!isSidebarCollapsed && (
                <i
                  className="bi bi-chevron-down sidebar-chevron"
                  style={{ transform: isCouponsOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                />
              )}
            </button>
            {!isSidebarCollapsed && isCouponsOpen && (
              <ul className="sidebar-submenu">
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "all-coupons" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("all-coupons")}
                  >
                    {currentView === "all-coupons" && <span className="active-dot-indicator" />}
                    <span>All Coupons</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "add-coupon" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("add-coupon")}
                  >
                    {currentView === "add-coupon" && <span className="active-dot-indicator" />}
                    <span>Create Coupon Page</span>
                  </button>
                </li>
              </ul>
            )}
          </li>

          {/* 6. REGISTERED USERS */}
          <li style={{ marginTop: "4px" }}>
            <button
              type="button"
              className={`sidebar-item-btn ${isUsersActive ? "active-primary" : ""}`}
              onClick={() => setCurrentView("users")}
              title="Registered Users & Last Login Activity"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-people-fill sidebar-icon" />
                {!isSidebarCollapsed && <span>Registered Users</span>}
              </div>
            </button>
          </li>

        </ul>
      </div>

      {/* Footer */}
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
