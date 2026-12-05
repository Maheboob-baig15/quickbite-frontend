import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Clock, Heart, MapPin, Star } from "lucide-react";
import api from "../../services/api";
import "../../components/common/FeaturedRestaurants.css";

function FavoritesPage() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFavorites = async () => {
    try {
      setLoading(true);
      const res = await api.get("/favorites");
      setFavorites(res.data || []);
    } catch (err) {
      console.error("Failed to load favorites:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFavorites();
  }, []);

  const handleRemoveFavorite = async (e, restaurantId) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await api.post(`/favorites/${restaurantId}`);
      setFavorites((prev) => prev.filter((r) => r.id !== restaurantId));
    } catch (err) {
      console.error("Failed to remove favorite:", err);
    }
  };

  return (
    <section
      className="featured-restaurants"
      style={{ minHeight: "calc(100vh - 76px)", paddingTop: "40px" }}
    >
      <div className="section-container">
        <Link
          to="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            color: "#64748b",
            fontWeight: 600,
            marginBottom: "20px",
          }}
        >
          <ArrowLeft size={18} />
          Back to home
        </Link>

        <div className="section-heading">
          <div>
            <span className="section-tag">SAVED PLACES</span>
            <h2>
              Your favorite <span>restaurants</span>
            </h2>
            <p>Quickly jump back to the places you love ordering from.</p>
          </div>
        </div>

        {loading ? (
          <div className="restaurants-loading">Loading your favorites...</div>
        ) : favorites.length === 0 ? (
          <div className="restaurants-empty">
            <Heart size={40} />
            <h3>No favorites saved yet</h3>
            <p>Tap the heart icon on any restaurant to save it here.</p>
          </div>
        ) : (
          <div className="restaurant-grid">
            {favorites.map((restaurant) => (
              <Link
                to={`/restaurants/${restaurant.id}`}
                className="restaurant-card"
                key={restaurant.id}
              >
                <div className="restaurant-image">
                  {restaurant.imageUrl ? (
                    <img
                      src={restaurant.imageUrl}
                      alt={restaurant.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <span>🍽️</span>
                  )}

                  <div
                    className={
                      restaurant.active
                        ? "restaurant-status open"
                        : "restaurant-status closed"
                    }
                  >
                    {restaurant.active ? "OPEN" : "CLOSED"}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleRemoveFavorite(e, restaurant.id)}
                    aria-label="Remove favorite"
                    style={{
                      position: "absolute",
                      top: "12px",
                      right: "12px",
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      background: "rgba(255,255,255,0.92)",
                      display: "grid",
                      placeItems: "center",
                      color: "#ef4444",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
                      zIndex: 2,
                    }}
                  >
                    <Heart size={18} fill="#ef4444" />
                  </button>

                  <div className="restaurant-rating">
                    <Star size={14} fill="currentColor" />
                    {restaurant.rating || 4.5}
                  </div>
                </div>

                <div className="restaurant-content">
                  <h3>{restaurant.name}</h3>
                  <p className="restaurant-cuisine">{restaurant.cuisineType}</p>
                  <div className="restaurant-details">
                    <span>
                      <Clock size={15} />
                      {restaurant.deliveryTime || "25-35 min"}
                    </span>
                    <span>
                      <MapPin size={15} />
                      {restaurant.address}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default FavoritesPage;