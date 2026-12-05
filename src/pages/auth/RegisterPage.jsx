import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import "./RegisterPage.css";

function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("CUSTOMER");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    
    try {
      const cleanEmail = email.trim().toLowerCase();

      await api.post("/users", {
        name: name.trim(),
        email: cleanEmail,
        phone: phone.trim(),
        password,
        role,
      });

      navigate("/verify-otp", {
        state: { email: cleanEmail, password, role },
        replace: true,
      });
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors) {
        setError(Object.values(apiErrors).join(" "));
      } else {
        setError(
          err.response?.data?.message ||
            "Registration failed. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-container">
        <div className="register-left">
          <Link to="/" className="register-brand">
            Quick<span>Bite</span>
          </Link>

          <div className="register-content">
            <p className="register-badge">JOIN QUICKBITE</p>
            <h1>
              Good food is just <span>a few clicks away.</span>
            </h1>
            <p className="register-description">
              Create your account and enjoy a faster, easier way to discover and
              order your favorite food.
            </p>

            <div className="register-benefits">
              <div className="benefit-item">
                <div className="benefit-icon">
                  <CheckCircle2 size={20} />
                </div>
                <div>
                  <h3>Order faster</h3>
                  <p>Save time with your favorite restaurants.</p>
                </div>
              </div>

              <div className="benefit-item">
                <div className="benefit-icon">
                  <CheckCircle2 size={20} />
                </div>
                <div>
                  <h3>Save your favorites</h3>
                  <p>Quickly reorder the food you love.</p>
                </div>
              </div>

              <div className="benefit-item">
                <div className="benefit-icon">
                  <CheckCircle2 size={20} />
                </div>
                <div>
                  <h3>Track every order</h3>
                  <p>Stay updated from kitchen to doorstep.</p>
                </div>
              </div>
            </div>
          </div>

          <p className="register-footer-text">
            Fresh food. Fast delivery. Better experience.
          </p>
        </div>

        <div className="register-right">
          <div className="register-card">
            <div className="register-heading">
              <h2>Create your account</h2>
              <p>Join QuickBite and start exploring great food.</p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="register-input-group">

                <div className="register-input-group">
  <label>I am signing up as</label>
  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
    {[
      { value: "CUSTOMER", label: "Customer" },
      { value: "RESTAURANT_OWNER", label: "Restaurant Partner" },
    ].map((option) => (
      <button
        type="button"
        key={option.value}
        onClick={() => setRole(option.value)}
        style={{
          padding: "11px 12px",
          borderRadius: "10px",
          fontWeight: 700,
          fontSize: "13px",
          border:
            role === option.value
              ? "2px solid #ff5a36"
              : "1px solid #dce1e7",
          background: role === option.value ? "#fff1ec" : "#ffffff",
          color: role === option.value ? "#ff5a36" : "#475569",
        }}
      >
        {option.label}
      </button>
    ))}
  </div>
</div>




                <label>Full name</label>
                <div className="register-input-wrapper">
                  <User size={19} />
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="register-input-group">
                <label>Email address</label>
                <div className="register-input-wrapper">
                  <Mail size={19} />
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="register-input-group">
                <label>Mobile number</label>
                <div className="register-input-wrapper">
                  <Phone size={19} />
                  <input
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    required
                  />
                </div>
              </div>

              <div className="register-input-group">
                <label>Password</label>
                <div className="register-input-wrapper">
                  <Lock size={19} />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <div className="register-input-group">
                <label>Confirm password</label>
                <div className="register-input-wrapper">
                  <Lock size={19} />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {error && <div className="register-error">{error}</div>}

              <button
                type="submit"
                className="register-submit"
                disabled={loading}
              >
                {loading ? "Creating account..." : "Create account"}
                <ArrowRight size={19} />
              </button>
            </form>

            <div className="already-account">
              <span>Already have an account?</span>
              <Link to="/login">Sign in</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;