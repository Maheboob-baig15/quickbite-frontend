import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Utensils,
  MapPin,
  Heart,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import "./LoginPage.css";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", {
        email: email.trim(),
        password,
      });

      login(response.data);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-left">
          <Link to="/" className="auth-brand">
            Quick<span>Bite</span>
          </Link>

          <div className="auth-content">
            <p className="auth-badge">WELCOME BACK</p>
            <h1>
              Your next favorite meal is <span>waiting.</span>
            </h1>
            <p className="auth-description">
              Sign in to discover great food, reorder your favorites, and keep
              track of every delicious delivery.
            </p>

            <div className="auth-features">
              <div className="feature-item">
                <div className="feature-icon">
                  <Utensils size={18} />
                </div>
                <div>
                  <strong>Discover great food</strong>
                  <span>Your favorite meals, anytime.</span>
                </div>
              </div>

              <div className="feature-item">
                <div className="feature-icon">
                  <MapPin size={18} />
                </div>
                <div>
                  <strong>Saved addresses</strong>
                  <span>Order faster with saved locations.</span>
                </div>
              </div>

              <div className="feature-item">
                <div className="feature-icon">
                  <Heart size={18} />
                </div>
                <div>
                  <strong>Your favorites</strong>
                  <span>Quick access to meals you love.</span>
                </div>
              </div>
            </div>
          </div>

          <div className="auth-footer-text">
            <span>Good food.</span>
            <span>Fast delivery.</span>
            <span>Happy moments.</span>
          </div>
        </div>

        <div className="auth-right">
          <div className="login-card">
            <div className="login-heading">
              <div className="login-small-icon">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h2>Welcome back</h2>
                <p>Sign in to continue your QuickBite journey.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label htmlFor="email">Email address</label>
                <div className="input-wrapper">
                  <Mail size={19} />
                  <input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <div
                className="password-label"
                style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
              >
                <label htmlFor="password">Password</label>
                <Link
                  to="/forgot-password"
                  style={{ fontSize: "13px", fontWeight: 700, color: "#ff5a36" }}
                >
                  Forgot password?
                </Link>
              </div>
                <div className="input-wrapper">
                  <Lock size={19} />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  style={{
                    marginBottom: "16px",
                    padding: "12px 14px",
                    borderRadius: "10px",
                    color: "#d94b32",
                    background: "#fff1ed",
                    fontSize: "14px",
                  }}
                >
                  {error}
                  {error.toLowerCase().includes("not verified") && (
                    <div style={{ marginTop: "8px" }}>
                      <Link
                        to="/verify-otp"
                        state={{ email: email.trim().toLowerCase() }}
                        style={{ color: "#ff5a36", fontWeight: 700, textDecoration: "underline" }}
                      >
                        Verify OTP now →
                      </Link>
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="login-submit"
                disabled={loading}
              >
                <span>{loading ? "Signing in..." : "Continue"}</span>
                <ArrowRight size={19} />
              </button>
            </form>

            <div className="secure-login">
              <ShieldCheck size={16} />
              <span>Your information is securely protected.</span>
            </div>

            <div className="auth-divider">
              <span>New to QuickBite?</span>
            </div>

            <Link to="/register" className="create-account-btn">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;