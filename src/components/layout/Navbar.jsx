import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { Link } from "react-router-dom";
import { MapPin, ShoppingBag, ShoppingCart, Menu, X } from "lucide-react";
import { useState } from "react";
import "./Navbar.css";
import UserMenu from "../common/UserMenu";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user } = useAuth();
  const { totalItems } = useCart();

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="nav-container">
        <Link to="/" className="brand" onClick={closeMenu}>
          <div className="brand-icon">
            <ShoppingBag size={20} />
          </div>
          <span>
            Quick<span>Bite</span>
          </span>
        </Link>

        <nav className="nav-links">
          <Link to="/">Home</Link>
          <a href="/#restaurants">Restaurants</a>
          <a href="/#categories">Categories</a>
        </nav>

        <div className="nav-actions">
          <Link to="/addresses" className="location-btn">
            <MapPin size={18} />
            <span>Addresses</span>
          </Link>

          <Link
            to="/cart"
            onClick={closeMenu}
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "42px",
              height: "42px",
              borderRadius: "12px",
              background: "#fff1ec",
              color: "#ff5a36",
            }}
            aria-label="View cart"
          >
            <ShoppingCart size={20} />
            {totalItems > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "-5px",
                  right: "-5px",
                  minWidth: "20px",
                  height: "20px",
                  padding: "0 5px",
                  borderRadius: "999px",
                  background: "#1f2937",
                  color: "#fff",
                  fontSize: "11px",
                  fontWeight: 700,
                  display: "grid",
                  placeItems: "center",
                }}
              >
                {totalItems}
              </span>
            )}
          </Link>

          {user ? (
            <UserMenu user={user} />
          ) : (
            <>
              <Link to="/login" className="login-btn">
                Log in
              </Link>
              <Link to="/register" className="signup-btn">
                Sign up
              </Link>
            </>
          )}

          <button
            type="button"
            className="menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="mobile-drawer">
          <div className="mobile-drawer-links">
            <Link to="/" onClick={closeMenu}>
              Home
            </Link>
            <a href="/#restaurants" onClick={closeMenu}>
              Restaurants
            </a>
            <a href="/#categories" onClick={closeMenu}>
              Categories
            </a>
            <Link to="/addresses" onClick={closeMenu}>
              Saved Addresses
            </Link>
          </div>

          {!user && (
            <div className="mobile-drawer-auth">
              <Link to="/login" className="mobile-login-btn" onClick={closeMenu}>
                Log in
              </Link>
              <Link to="/register" className="mobile-signup-btn" onClick={closeMenu}>
                Sign up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

export default Navbar;