import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  KeyRound,
} from "lucide-react";

import api from "../../services/api";
import "./LoginPage.css";

function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1 = send OTP, 2 = reset password
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const res = await api.post("/auth/forgot-password", {
        email: email.trim().toLowerCase(),
      });
      setMessage(res.data?.message || "Password reset OTP sent to your email.");
      setStep(2);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not send reset OTP. Check the email."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (otp.trim().length !== 6) {
      setError("Please enter the 6-digit OTP.");
      return;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/reset-password", {
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
        newPassword,
      });
      setMessage(res.data?.message || "Password reset successfully!");
      setTimeout(() => navigate("/login", { replace: true }), 1500);
    } catch (err) {
      setError(
        err.response?.data?.message || "Invalid or expired OTP. Please try again."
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
            <p className="auth-badge">ACCOUNT RECOVERY</p>
            <h1>
              Reset your <span>password securely.</span>
            </h1>
            <p className="auth-description">
              We'll send a one-time 6-digit verification code to your registered
              email so you can get back to ordering in seconds.
            </p>
          </div>

          <div className="auth-footer-text">
            <span>Fast recovery.</span>
            <span>OTP protected.</span>
            <span>Always secure.</span>
          </div>
        </div>

        <div className="auth-right">
          <div className="login-card">
            <div className="login-heading">
              <div className="login-small-icon">
                <KeyRound size={20} />
              </div>
              <div>
                <h2>{step === 1 ? "Forgot password?" : "Set new password"}</h2>
                <p>
                  {step === 1
                    ? "Enter your registered email to receive an OTP."
                    : `Enter the OTP sent to ${email} and choose a new password.`}
                </p>
              </div>
            </div>

            {step === 1 ? (
              <form onSubmit={handleSendOtp}>
                <div className="input-group">
                  <label htmlFor="fp-email">Email address</label>
                  <div className="input-wrapper">
                    <Mail size={19} />
                    <input
                      id="fp-email"
                      type="email"
                      placeholder="Enter your registered email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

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
                  <span>{loading ? "Sending OTP..." : "Send Reset OTP"}</span>
                  <ArrowRight size={19} />
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword}>
                <div className="input-group">
                  <label htmlFor="fp-otp">6-Digit OTP</label>
                  <div className="input-wrapper">
                    <ShieldCheck size={19} />
                    <input
                      id="fp-otp"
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

                <div className="input-group">
                  <label htmlFor="fp-new-pass">New password</label>
                  <div className="input-wrapper">
                    <Lock size={19} />
                    <input
                      id="fp-new-pass"
                      type={showPassword ? "text" : "password"}
                      placeholder="At least 8 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>

                <div className="input-group">
                  <label htmlFor="fp-confirm-pass">Confirm new password</label>
                  <div className="input-wrapper">
                    <Lock size={19} />
                    <input
                      id="fp-confirm-pass"
                      type={showPassword ? "text" : "password"}
                      placeholder="Re-enter new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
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
                  <span>{loading ? "Resetting..." : "Reset Password"}</span>
                  <ArrowRight size={19} />
                </button>
              </form>
            )}

            <div className="auth-divider">
              <span>Remembered your password?</span>
            </div>

            <Link to="/login" className="create-account-btn">
              Back to Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;