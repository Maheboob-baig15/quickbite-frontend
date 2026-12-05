import { ArrowRight, Clock, Heart, MapPin, Star, Store, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import "./FeaturedRestaurants.css";

function FeaturedRestaurants({ searchQuery, selectedCategory, onResetFilters }) {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { user } = useAuth();
const navigate = useNavigate();
const [favoriteIds, setFavoriteIds] = useState(new Set());

useEffect(() => {
  if (!user) {
    setFavoriteIds(new Set());
    return;
  }
  api
    .get("/favorites")
    .then((res) => setFavoriteIds(new Set((res.data || []).map((r) => r.id))))
    .catch(() => {});
}, [user]);

const handleToggleFavorite = async (e, restaurantId) => {
  e.preventDefault();
  e.stopPropagation();
  if (!user) {
    navigate("/login");
    return;
  }
  try {
    const res = await api.post(`/favorites/${restaurantId}`);
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (res.data.favorited) next.add(restaurantId);
      else next.delete(restaurantId);
      return next;
    });
  } catch (err) {
    console.error("Failed to toggle favorite:", err);
  }
};

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        setLoading(true);
        setError("");

        const activeFilter = searchQuery || selectedCategory;

        if (!activeFilter) {
          const response = await api.get("/restaurants");
          setRestaurants(response.data || []);
          return;
        }

        // Search both restaurants (name/cuisine) and foods (name/category)
        const [allRestaurantsRes, matchingRestaurantsRes, matchingFoodsRes] =
          await Promise.all([
            api.get("/restaurants"),
            api.get(`/restaurants/search?query=${encodeURIComponent(activeFilter)}`),
            selectedCategory
              ? api.get(`/foods/category/${encodeURIComponent(selectedCategory)}`)
              : api.get(`/foods/search?query=${encodeURIComponent(searchQuery)}`),
          ]);

        const matchedIds = new Set([
          ...(matchingRestaurantsRes.data || []).map((r) => r.id),
          ...(matchingFoodsRes.data || []).map((f) => f.restaurantId),
        ]);

        const filtered = (allRestaurantsRes.data || []).filter((r) =>
          matchedIds.has(r.id)
        );
        setRestaurants(filtered);
      } catch (err) {
        console.error("Failed to load restaurants:", err);
        setError("Unable to load restaurants. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, [searchQuery, selectedCategory]);

  const activeFilterLabel = searchQuery
    ? `Search: "${searchQuery}"`
    : selectedCategory
    ? `Category: ${selectedCategory}`
    : "";

  return (
    <section className="featured-restaurants" id="restaurants">
      <div className="section-container">
        <div className="section-heading">
          <div>
            <span className="section-tag">FEATURED RESTAURANTS</span>
            <h2>
              {activeFilterLabel ? (
                <>
                  Results for <span>{searchQuery || selectedCategory}</span>
                </>
              ) : (
                <>
                  Popular near <span>you</span>
                </>
              )}
            </h2>
            <p>
              Discover top-rated restaurants and order your favorite food with
              just a few clicks.
            </p>
          </div>

          {activeFilterLabel ? (
            <button
              type="button"
              className="view-all-btn"
              onClick={onResetFilters}
            >
              Clear filter
              <X size={16} />
            </button>
          ) : (
            <button
              type="button"
              className="view-all-btn"
              onClick={onResetFilters}
            >
              View all
              <ArrowRight size={18} />
            </button>
          )}
        </div>

        {loading ? (
          <div className="restaurants-loading">Loading restaurants...</div>
        ) : error ? (
          <div className="restaurants-error">{error}</div>
        ) : (
          <div className="restaurant-grid">
            {restaurants.length === 0 ? (
              <div className="restaurants-empty">
                <Store size={40} />
                <h3>No restaurants matched</h3>
                <p>Try another search term or clear your filter.</p>
              </div>
            ) : (
              restaurants.map((restaurant) => (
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
                  onClick={(e) => handleToggleFavorite(e, restaurant.id)}
                  aria-label="Toggle favorite"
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
                    color: favoriteIds.has(restaurant.id) ? "#ef4444" : "#64748b",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
                    zIndex: 2,
                  }}
                >
                  <Heart
                    size={18}
                    fill={favoriteIds.has(restaurant.id) ? "#ef4444" : "none"}
                  />
                </button>


                    <div className="restaurant-rating">
                      <Star size={14} fill="currentColor" />
                      {restaurant.rating || 4.5}
                    </div>
                  </div>

                  <div className="restaurant-content">
                    <h3>{restaurant.name}</h3>
                    <p className="restaurant-cuisine">
                      {restaurant.cuisineType}
                    </p>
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
              ))
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedRestaurants;