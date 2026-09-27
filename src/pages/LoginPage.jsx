import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/LoginPage.css";

export function LoginPage() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "admin@rsholidays.com",
        password: "admin",
        rememberMe: true,
    });

    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const validate = () => {
        const newErrors = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formData.email.trim()) {
            newErrors.email = "Email address is required";
        } else if (!emailRegex.test(formData.email.trim())) {
            newErrors.email = "Please enter a valid email address (e.g. name@example.com)";
        }

        if (!formData.password) {
            newErrors.password = "Password is required";
        } else if (formData.password.length < 4) {
            newErrors.password = "Password must be at least 4 characters long";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));

        if (errors[name]) {
            setErrors((prev) => ({
                ...prev,
                [name]: "",
            }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validate()) {
            return;
        }

        setIsLoading(true);

        // Simulate authentication delay for smooth UX
        setTimeout(() => {
            setIsLoading(false);
            navigate("/admin");
        }, 600);
    };

    const handleQuickFill = () => {
        setFormData({
            email: "admin@rsholidays.com",
            password: "admin",
            rememberMe: true,
        });
        setErrors({});
    };

    return (
        <div className="login-page-wrapper">
            <div className="login-card-container">
                {/* Left Side: Brand Visual */}
                <div className="login-banner-col">
                    <img
                        src="/images/login-page-banner.png"
                        alt="RS Holidays Travel"
                        className="login-banner-bg-img"
                        onError={(e) => {
                            // Fallback background image if local image has issues
                            e.target.src =
                                "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1000&q=80";
                        }}
                    />
                    {/* <div className="login-banner-overlay" />

          <div className="login-banner-content">
            <div className="banner-logo-box">
              <img
                src="/images/RS-logo.png"
                alt="RS Holidays"
                className="banner-logo-img"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
              <div>
                <strong style={{ color: "#0f172a", fontSize: "1.1rem" }}>
                  RS HOLIDAYS
                </strong>
                <div
                  style={{
                    fontSize: "0.65rem",
                    color: "#e11d48",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                  }}
                >
                  ADMIN PORTAL
                </div>
              </div>
            </div>

            <div className="banner-quote">
              <span className="banner-badge">Holidays Admin Suite</span>
              <h2 className="banner-headline">
                Manage Tours, Packages & Itineraries Seamlessly
              </h2>
              <p className="banner-subtext">
                Your centralized dashboard for curating high-altitude treks,
                overland circuits, cultural expeditions and holiday bookings.
              </p>
            </div>

            <div
              style={{
                fontSize: "0.78rem",
                color: "#94a3b8",
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>Explore • Plan • Travel • Repeat</span>
              <span>v2.4</span>
            </div>
          </div> */}
                </div>

                {/* Right Side: Form */}
                <div className="login-form-col">
                    <div className="admin-badge-row">
                        <span className="admin-tag">ADMIN PANEL</span>
                    </div>
                    <div className="admin-indicator-bar" />

                    <h1 className="login-heading">Welcome Back</h1>
                    <p className="login-subheading">Sign in to manage RS Holidays</p>

                    <form onSubmit={handleSubmit} noValidate>
                        {/* Email Field */}
                        <div className="form-group-custom">
                            <label className="form-label-custom" htmlFor="email">
                                Email Address <span style={{ color: "#e11d48" }}>*</span>
                            </label>
                            <div className="input-icon-wrapper">
                                <i className="bi bi-envelope input-icon-prefix" />
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Enter your email"
                                    className={`custom-input ${errors.email ? "input-error" : ""}`}
                                    autoComplete="username"
                                />
                            </div>
                            {errors.email && (
                                <div className="error-feedback-text">
                                    <i className="bi bi-exclamation-circle" /> {errors.email}
                                </div>
                            )}
                        </div>

                        {/* Password Field */}
                        <div className="form-group-custom">
                            <label className="form-label-custom" htmlFor="password">
                                Password <span style={{ color: "#e11d48" }}>*</span>
                            </label>
                            <div className="input-icon-wrapper">
                                <i className="bi bi-lock input-icon-prefix" />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
                                    className={`custom-input ${errors.password ? "input-error" : ""
                                        }`}
                                    autoComplete="current-password"
                                />
                                <button
                                    type="button"
                                    className="password-toggle-btn"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label="Toggle password visibility"
                                >
                                    <i
                                        className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"
                                            }`}
                                    />
                                </button>
                            </div>
                            {errors.password && (
                                <div className="error-feedback-text">
                                    <i className="bi bi-exclamation-circle" /> {errors.password}
                                </div>
                            )}
                        </div>

                        {/* Extras: Remember me & Forgot Password */}
                        <div className="form-extras-row">
                            <label className="remember-checkbox-label">
                                <input
                                    type="checkbox"
                                    name="rememberMe"
                                    checked={formData.rememberMe}
                                    onChange={handleChange}
                                />
                                Remember me
                            </label>
                            <a
                                href="#forgot-password"
                                onClick={(e) => {
                                    e.preventDefault();
                                    alert("Password reset instructions have been sent to your administrator email.");
                                }}
                                className="forgot-password-link"
                            >
                                Forgot Password?
                            </a>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            className="login-submit-btn"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <span
                                        className="spinner-border spinner-border-sm"
                                        role="status"
                                        aria-hidden="true"
                                    />
                                    <span>Authenticating...</span>
                                </>
                            ) : (
                                <>
                                    <span>Login </span>
                                    <i className="bi bi-arrow-right" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Quick Demo Credentials */}
                    {/* <div className="demo-credentials-pill">
                        <div>
                            <span>Demo login: </span>
                            <strong style={{ color: "#334155" }}>admin@rsholidays.com</strong>
                        </div>
                        <button
                            type="button"
                            className="quick-fill-btn"
                            onClick={handleQuickFill}
                        >
                            Auto Fill
                        </button>
                    </div> */}
                </div>
            </div>
        </div>
    );
}

export default LoginPage;