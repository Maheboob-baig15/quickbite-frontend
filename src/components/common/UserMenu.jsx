import { useAuth } from "../../context/AuthContext";
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";


import {
  User,
  Package,
  MapPin,
  Heart,
  Settings,
  Navigation,
  Moon,
  LogOut,
  ChevronDown
} from "lucide-react";

import "./UserMenu.css";

function UserMenu({ user }) {
  const [open, setOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const menuRef = useRef(null);

  const { logout } = useAuth();
  const navigate = useNavigate();

  const firstLetter = user?.name
    ? user.name.charAt(0).toUpperCase()
    : "U";

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);

    document.body.classList.toggle(
      "dark-mode"
    );
  };

  return (
    <div
      className="user-menu"
      ref={menuRef}
    >
      {/* User Button */}
      <button
        className="user-profile-btn"
        onClick={() => setOpen(!open)}
      >
        <div className="user-avatar">
          {firstLetter}
        </div>

        <div className="user-info">
          <span className="user-name">
            {user?.name || "User"}
          </span>

          <span className="user-greeting">
            Welcome back
          </span>
        </div>

        <ChevronDown
          size={18}
          className={
            open
              ? "rotate-icon"
              : ""
          }
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="user-dropdown">

          {/* User Header */}
          <div className="dropdown-user-header">

            <div className="dropdown-avatar">
              {firstLetter}
            </div>

            <div>
              <h4>
                {user?.name || "User"}
              </h4>

              <p>
                {user?.email ||
                  "user@quickbite.com"}
              </p>
            </div>

          </div>

          <div className="dropdown-divider" />

          {/* Menu Links */}

          <Link
            to="/profile"
            className="dropdown-item"
            onClick={() => setOpen(false)}
          >
            <User size={19} />
            <span>My Profile</span>
          </Link>

          <Link
            to="/orders"
            className="dropdown-item"
            onClick={() => setOpen(false)}
          >
            <Package size={19} />
            <span>My Orders</span>
          </Link>

          <Link
            to="/addresses"
            className="dropdown-item"
            onClick={() => setOpen(false)}
          >
            <MapPin size={19} />
            <span>Saved Addresses</span>
          </Link>

          <Link
            to="/favorites"
            className="dropdown-item"
            onClick={() => setOpen(false)}
          >
            <Heart size={19} />
            <span>Favorites</span>
          </Link>

          <div className="dropdown-divider" />

          {/* Dark Mode */}
          <button
            className="dropdown-item dark-mode-btn"
            onClick={toggleDarkMode}
          >
            <Moon size={19} />

            <span>Dark Mode</span>

            <div
              className={`theme-switch ${
                darkMode ? "active" : ""
              }`}
            >
              <div className="switch-circle" />
            </div>
          </button>

          <Link
            to="/settings"
            className="dropdown-item"
            onClick={() => setOpen(false)}
          >
            <Settings size={19} />
            <span>Settings</span>
          </Link>

                    {user?.role === "RESTAURANT_OWNER" && (
            <Link
              to="/partner"
              className="dropdown-item"
              onClick={() => setOpen(false)}
            >
              <Settings size={19} />
              <span>Partner Dashboard</span>
            </Link>
          )}

          {user?.role === "ADMIN" && (
            <Link
              to="/admin"
              className="dropdown-item"
              onClick={() => setOpen(false)}
            >
              <Settings size={19} />
              <span>Admin Control Center</span>
            </Link>
          )}

          {(user?.role === "RESTAURANT_OWNER" || user?.role === "ADMIN") && (
  <Link
    to="/delivery"
    className="dropdown-item"
    onClick={() => setOpen(false)}
  >
    <Navigation size={19} />
    <span>Delivery Live GPS</span>
  </Link>
)}

          <div className="dropdown-divider" />

          {/* Logout */}
          <button
              type="button"
              className="dropdown-item logout-btn"
              onClick={() => {
                logout();
                setOpen(false);
                navigate("/", { replace: true });
          }}
          >
           <LogOut size={19} />
           <span>Log out</span>
        </button>

        </div>
      )}
    </div>
  );
}

export default UserMenu;