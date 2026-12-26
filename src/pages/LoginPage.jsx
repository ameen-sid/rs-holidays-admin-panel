import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "../services/api";
import "../styles/LoginPage.css";

export function LoginPage() {
    const navigate = useNavigate();

    // If already authenticated as admin, redirect directly to dashboard
    useEffect(() => {
        if (authApi.isAuthenticated()) {
            navigate("/admin", { replace: true });
        }
    }, [navigate]);

    // No pre-filled credentials
    const [formData, setFormData] = useState({
        email: "",
        password: "",
        rememberMe: false,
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
            newErrors.email = "Please enter a valid email address";
        }

        if (!formData.password) {
            newErrors.password = "Password is required";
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) {
            return;
        }

        setIsLoading(true);

        try {
            const res = await authApi.adminLogin({
                email: formData.email.trim(),
                password: formData.password,
            });

            const userRole = (res.user?.role || "").toUpperCase();
            if (res.user && userRole === "ADMIN") {
                navigate("/admin", { replace: true });
            } else {
                authApi.logout();
                setErrors({ email: "Access restricted: This portal is strictly reserved for Administrators only." });
            }
        } catch (err) {
            setErrors({ email: err.message || "Invalid admin credentials." });
        } finally {
            setIsLoading(false);
        }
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
                            e.target.src =
                                "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1000&q=80";
                        }}
                    />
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
                                    className={`custom-input ${errors.password ? "input-error" : ""}`}
                                    autoComplete="current-password"
                                />
                                <button
                                    type="button"
                                    className="password-toggle-btn"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label="Toggle password visibility"
                                >
                                    <i
                                        className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}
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
                                    alert("Please contact the primary system administrator to reset credentials.");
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
                </div>
            </div>
        </div>
    );
}

export default LoginPage;
