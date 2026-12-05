import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mail, ShieldCheck, ArrowRight, RefreshCw } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import "./LoginPage.css";

function VerifyOtpPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();

  const initialEmail = location.state?.email || "";
  const signupPassword = location.state?.password || "";

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState(
    initialEmail ? `We sent a 6-digit OTP to ${initialEmail}.` : ""
  );
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    if (otp.trim().length !== 6) {
      setError("Please enter the 6-digit OTP code.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/auth/verify-signup-otp", {
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      });

      // Auto-login if the user just came from RegisterPage
      if (signupPassword) {
        const loginRes = await api.post("/auth/login", {
          email: email.trim().toLowerCase(),
          password: signupPassword,
        });
        login(loginRes.data);
        navigate(
          loginRes.data.role === "RESTAURANT_OWNER" ? "/partner" : "/",
          { replace: true }
        );
      } else {
        setMessage("Email verified! Redirecting to login...");
        setTimeout(() => navigate("/login", { replace: true }), 1200);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Invalid or expired OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim()) {
      setError("Enter your email address first.");
      return;
    }
    setError("");
    setMessage("");
    setResending(true);
    try {
      const res = await api.post("/auth/resend-otp", {
        email: email.trim().toLowerCase(),
        purpose: "SIGNUP",
      });
      setMessage(res.data?.message || "A new OTP has been sent to your email.");
      setCooldown(30);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend OTP.");
    } finally {
      setResending(false);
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
            <p className="auth-badge">EMAIL VERIFICATION</p>
            <h1>
              Confirm your <span>email address.</span>
            </h1>
            <p className="auth-description">
              Enter the 6-digit verification code we sent to your inbox to
              activate your QuickBite account.
            </p>
          </div>

          <div className="auth-footer-text">
            <span>Secure accounts.</span>
            <span>Genuine users.</span>
            <span>Fast delivery.</span>
          </div>
        </div>

        <div className="auth-right">
          <div className="login-card">
            <div className="login-heading">
              <div className="login-small-icon">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h2>Verify OTP</h2>
                <p>Enter the 6-digit code sent to your email.</p>
              </div>
            </div>

            <form onSubmit={handleVerify}>
              <div className="input-group">
                <label htmlFor="verify-email">Email address</label>
                <div className="input-wrapper">
                  <Mail size={19} />
                  <input
                    id="verify-email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label htmlFor="verify-otp">6-Digit OTP</label>
                <div className="input-wrapper">
                  <ShieldCheck size={19} />
                  <input
                    id="verify-otp"
                    type="text"
                    inputMode="numeric"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    required
                    style={{ letterSpacing: "4px", fontWeight: 700 }}
                  />
                </div>
              </div>

              {message && (
                <div
                  style={{
                    marginBottom: "14px",
                    padding: "11px 14px",
                    borderRadius: "10px",
                    color: "#15803d",
                    background: "#ecfdf3",
                    fontSize: "14px",
                    fontWeight: 600,
                  }}
                >
                  {message}
                </div>
              )}

              {error && (
                <div
                  style={{
                    marginBottom: "14px",
                    padding: "11px 14px",
                    borderRadius: "10px",
                    color: "#d94b32",
                    background: "#fff1ed",
                    fontSize: "14px",
                    fontWeight: 600,
                  }}
                >
                  {error}
                </div>
              )}

              <button type="submit" className="login-submit" disabled={loading}>
                <span>{loading ? "Verifying..." : "Verify & Continue"}</span>
                <ArrowRight size={19} />
              </button>
            </form>

            <div
              style={{
                marginTop: "16px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: "14px",
              }}
            >
              <button
                type="button"
                onClick={handleResend}
                disabled={resending || cooldown > 0}
                style={{
                  background: "transparent",
                  color: cooldown > 0 ? "#94a3b8" : "#ff5a36",
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  cursor: cooldown > 0 ? "not-allowed" : "pointer",
                }}
              >
                <RefreshCw size={15} />
                {cooldown > 0
                  ? `Resend in ${cooldown}s`
                  : resending
                  ? "Sending..."
                  : "Resend OTP"}
              </button>

              <Link
                to="/login"
                style={{ color: "#64748b", fontWeight: 600 }}
              >
                Back to login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VerifyOtpPage;