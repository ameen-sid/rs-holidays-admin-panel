import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Navbar.css";

export function Navbar({ searchQuery, setSearchQuery }) {
  const navigate = useNavigate();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProfileMenu(false);
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    navigate("/");
  };

  return (
    <header className="app-navbar" ref={dropdownRef}>
      {/* Search Bar */}
      <div className="navbar-search-wrapper">
        <i className="bi bi-search navbar-search-icon" />
        <input
          type="text"
          placeholder="Search bookings, customers, packages..."
          value={searchQuery || ""}
          onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
          className="navbar-search-input"
        />
      </div>

      {/* Right Controls */}
      <div className="navbar-right-section">
        {/* Notification Bell */}
        <div style={{ position: "relative" }}>
          <button
            type="button"
            className="notification-bell-btn"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            aria-label="Notifications"
          >
            <i className="bi bi-bell" />
            <span className="notification-badge-dot" />
          </button>

          {showNotifications && (
            <div className="profile-dropdown-menu" style={{ width: "280px" }}>
              <div
                style={{
                  padding: "10px 16px",
                  borderBottom: "1px solid #f1f5f9",
                  fontWeight: "700",
                  fontSize: "0.85rem",
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>Recent Notifications</span>
                <span style={{ fontSize: "0.75rem", color: "#e11d48" }}>
                  3 new
                </span>
              </div>
              <div style={{ padding: "8px 16px", fontSize: "0.8rem", color: "#475569" }}>
                <p style={{ margin: "4px 0", fontWeight: 600 }}>New booking enquiry</p>
                <span style={{ fontSize: "0.72rem", color: "#94a3b8" }}>Kasol Kheerganga Trek • 5m ago</span>
              </div>
              <div style={{ padding: "8px 16px", fontSize: "0.8rem", color: "#475569" }}>
                <p style={{ margin: "4px 0", fontWeight: 600 }}>Package updated</p>
                <span style={{ fontSize: "0.72rem", color: "#94a3b8" }}>Kashmir 6D/5N • 1h ago</span>
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div style={{ position: "relative" }}>
          <button
            type="button"
            className="user-profile-menu-btn"
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
          >
            <div className="user-avatar-circle">
              <i className="bi bi-person-fill" />
            </div>
            <div className="user-meta-text">
              <div className="user-meta-name">Admin</div>
              <div className="user-meta-role">Administrator</div>
            </div>
            <i className="bi bi-chevron-down user-chevron" />
          </button>

          {showProfileMenu && (
            <div className="profile-dropdown-menu">
              <div style={{ padding: "10px 16px", borderBottom: "1px solid #f1f5f9" }}>
                <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "#0f172a" }}>
                  RS Holidays Admin
                </div>
                <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                  admin@rsholidays.com
                </div>
              </div>

              <button
                type="button"
                className="dropdown-item-link"
                onClick={() => alert("Admin profile details")}
              >
                <i className="bi bi-person" />
                <span>My Profile</span>
              </button>

              <button
                type="button"
                className="dropdown-item-link"
                onClick={() => alert("Portal settings")}
              >
                <i className="bi bi-gear" />
                <span>Settings</span>
              </button>

              <div className="dropdown-divider" />

              <button
                type="button"
                className="dropdown-item-link"
                style={{ color: "#e11d48" }}
                onClick={handleLogout}
              >
                <i className="bi bi-box-arrow-right" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
