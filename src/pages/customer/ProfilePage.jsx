import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import {
  User,
  Mail,
  Phone,
  X,
  Calendar,
  Pencil,
  ShieldCheck,
} from "lucide-react";

import "./ProfilePage.css";

function ProfilePage() {
  const { user, updateUser } = useAuth();

  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState(user?.name || "");
  const [editPhone, setEditPhone] = useState(user?.phone || "");
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState("");

  const openEditModal = () => {
    setEditName(user?.name || "");
    setEditPhone(user?.phone || "");
    setEditError("");
    setShowEditModal(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setEditError("");
    try {
      setSaving(true);
      const res = await api.put("/users/me", {
        name: editName.trim(),
        phone: editPhone.trim(),
      });
      updateUser({ name: res.data.name, phone: res.data.phone });
      setShowEditModal(false);
    } catch (err) {
      setEditError(
        err.response?.data?.message || "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const firstLetter = user?.name
    ? user.name.charAt(0).toUpperCase()
    : "U";

  return (
    <div className="profile-page">
      <div className="profile-container">
        {/* Profile Header */}
        <section className="profile-header">
          <div className="profile-avatar">{firstLetter}</div>

          <div className="profile-header-info">
            <p className="profile-label">MY PROFILE</p>
            <h1>{user?.name || "User"}</h1>
            <p>Manage your personal information and account.</p>
          </div>

          <button
            type="button"
            className="edit-profile-btn"
            onClick={openEditModal}
          >
            <Pencil size={18} />
            Edit profile
          </button>
        </section>

        {/* Account Details */}
        <section className="profile-section">
          <div className="section-heading">
            <div>
              <h2>Personal information</h2>
              <p>Your account details and contact information.</p>
            </div>
          </div>

          <div className="profile-details">
            <div className="profile-detail-card">
              <div className="detail-icon">
                <User size={20} />
              </div>
              <div>
                <span>Full name</span>
                <strong>{user?.name || "Not available"}</strong>
              </div>
            </div>

            <div className="profile-detail-card">
              <div className="detail-icon">
                <Mail size={20} />
              </div>
              <div>
                <span>Email address</span>
                <strong>{user?.email || "Not added"}</strong>
              </div>
            </div>

            <div className="profile-detail-card">
              <div className="detail-icon">
                <Phone size={20} />
              </div>
              <div>
                <span>Mobile number</span>
                <strong>{user?.phone || "Not added"}</strong>
              </div>
            </div>

            <div className="profile-detail-card">
              <div className="detail-icon">
                <Calendar size={20} />
              </div>
              <div>
                <span>Member since</span>
                <strong>Recently joined</strong>
              </div>
            </div>
          </div>
        </section>

        {/* Account Security */}
        <section className="profile-section security-section">
          <div className="section-heading">
            <div>
              <h2>Account security</h2>
              <p>Keep your QuickBite account secure.</p>
            </div>
          </div>

          <div className="security-card">
            <div className="security-icon">
              <ShieldCheck size={24} />
            </div>

            <div className="security-content">
              <h3>Your account is protected</h3>
              <p>
                You can manage your password and verification settings from your
                account settings.
              </p>
            </div>
          </div>
        </section>
      </div>

      {showEditModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.55)",
            display: "grid",
            placeItems: "center",
            zIndex: 1000,
            padding: "16px",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "20px",
              padding: "24px",
              width: "100%",
              maxWidth: "420px",
              boxShadow: "0 20px 50px rgba(0,0,0,0.18)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "18px",
              }}
            >
              <h2 style={{ margin: 0, fontSize: "20px", color: "#202b3b" }}>
                Edit Profile
              </h2>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                style={{ background: "transparent", color: "#64748b" }}
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSaveProfile}
              style={{ display: "flex", flexDirection: "column", gap: "14px" }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "13px",
                    fontWeight: 700,
                    marginBottom: "6px",
                  }}
                >
                  Full Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  style={{
                    width: "100%",
                    padding: "11px 14px",
                    borderRadius: "10px",
                    border: "1px solid #dce1e7",
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "13px",
                    fontWeight: 700,
                    marginBottom: "6px",
                  }}
                >
                  Phone Number (10 digits)
                </label>
                <input
                  type="tel"
                  value={editPhone}
                  onChange={(e) =>
                    setEditPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  required
                  style={{
                    width: "100%",
                    padding: "11px 14px",
                    borderRadius: "10px",
                    border: "1px solid #dce1e7",
                  }}
                />
              </div>

              {editError && (
                <div
                  style={{
                    color: "#dc2626",
                    fontSize: "13px",
                    fontWeight: 600,
                  }}
                >
                  {editError}
                </div>
              )}

              <button
                type="submit"
                disabled={saving}
                style={{
                  height: "44px",
                  borderRadius: "12px",
                  background: "#ff5a36",
                  color: "#ffffff",
                  fontWeight: 700,
                  marginTop: "4px",
                }}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfilePage;