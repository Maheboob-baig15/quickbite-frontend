import {
  ArrowLeft,
  Clock,
  MapPin,
  Star,
  Plus,
  Minus,
  ShoppingBag,
} from "lucide-react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useCart } from "../../context/CartContext";
import api from "../../services/api";
import "./RestaurantPage.css";

function RestaurantPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    cartItems,
    addToCart,
    increaseQuantity,
    decreaseQuantity,
    totalItems,
  } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [foods, setFoods] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [vegOnly, setVegOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRestaurantData = async () => {
      try {
        setLoading(true);
        setError("");
        const [restaurantResponse, foodsResponse, reviewsResponse] = await Promise.all([
          api.get(`/restaurants/${id}`),
          api.get(`/foods/restaurant/${id}`),
          api.get(`/reviews/restaurant/${id}`).catch(() => ({ data: [] })),
        ]);
        setRestaurant(restaurantResponse.data);
        setFoods(foodsResponse.data || []);
        setReviews(reviewsResponse.data || []);
      } catch (err) {
        console.error("Failed to load restaurant:", err);
        setError("Unable to load restaurant details.");
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurantData();
  }, [id]);

  if (loading) {
    return (
      <div className="restaurant-page">
        <div className="restaurant-container">
          <div className="restaurant-loading">Loading restaurant...</div>
        </div>
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div className="restaurant-page">
        <div className="restaurant-container">
          <div className="restaurant-not-found">
            <h2>{error || "Restaurant not found"}</h2>
            <Link to="/">Go back home</Link>
          </div>
        </div>
      </div>
    );
  }

  const getFoodQuantity = (foodId) => {
    const item = cartItems.find((item) => item.id === foodId);
    return item ? item.quantity : 0;
  };

  const displayedFoods = vegOnly ? foods.filter((f) => f.veg) : foods;

  return (
    <div className="restaurant-page">
      <div className="restaurant-container">
        <Link to="/" className="back-home-btn">
          <ArrowLeft size={19} />
          Back to restaurants
        </Link>

        <section className="restaurant-hero">
          <div className="restaurant-hero-image" style={{ overflow: "hidden" }}>
            {restaurant.imageUrl ? (
              <img
                src={restaurant.imageUrl}
                alt={restaurant.name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              "🍽️"
            )}
          </div>

          <div className="restaurant-hero-content">
            <div className="restaurant-title-row">
              <div>
                <p className="restaurant-label">RESTAURANT</p>
                <h1>{restaurant.name}</h1>
              </div>

              <div className="restaurant-rating-large">
                <Star size={17} fill="currentColor" />
                {restaurant.rating || 4.5}
              </div>
            </div>

            <p className="restaurant-cuisine-large">{restaurant.cuisineType}</p>
            <p className="restaurant-description">{restaurant.description}</p>

            <div className="restaurant-meta">
              <span>
                <Clock size={17} />
                {restaurant.deliveryTime || "25-35 min"}
              </span>
              <span>
                <MapPin size={17} />
                {restaurant.address}
              </span>
            </div>
          </div>
        </section>

        <section className="restaurant-menu">
          <div className="menu-header">
            <div>
              <p className="menu-label">EXPLORE THE MENU</p>
              <h2>Popular dishes</h2>
              <p>Choose your favorite dishes and add them to your cart.</p>
            </div>

            <button
              type="button"
              onClick={() => setVegOnly((prev) => !prev)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "10px 16px",
                borderRadius: "12px",
                border: vegOnly ? "1px solid #16a34a" : "1px solid #e2e8f0",
                background: vegOnly ? "#ecfdf3" : "#ffffff",
                color: vegOnly ? "#15803d" : "#475569",
                fontWeight: 700,
                fontSize: "13px",
              }}
            >
              <span
                style={{
                  width: "12px",
                  height: "12px",
                  borderRadius: "3px",
                  border: "2px solid #16a34a",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <span
                  style={{
                    width: "6px",
                    height: "6px",
                    borderRadius: "50%",
                    background: "#16a34a",
                  }}
                />
              </span>
              Veg Only
            </button>
          </div>

          <div className="food-list">
            {displayedFoods.length === 0 ? (
              <div className="restaurant-not-found">
                <h3>No dishes found</h3>
                <p>
                  {vegOnly
                    ? "No vegetarian items listed yet. Turn off Veg Only to see all dishes."
                    : "This restaurant hasn't added any food items yet."}
                </p>
              </div>
            ) : (
              displayedFoods.map((food) => {
                const quantity = getFoodQuantity(food.id);
                const badgeColor = food.veg ? "#16a34a" : "#dc2626";

                return (
                  <div className="food-card" key={food.id}>
                    <div className="food-image" style={{ overflow: "hidden" }}>
                      {food.imageUrl ? (
                        <img
                          src={food.imageUrl}
                          alt={food.name}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        "🍽️"
                      )}
                    </div>

                    <div className="food-info">
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          marginBottom: "6px",
                        }}
                      >
                        <span
                          title={food.veg ? "Veg" : "Non-Veg"}
                          style={{
                            width: "15px",
                            height: "15px",
                            borderRadius: "4px",
                            border: `2px solid ${badgeColor}`,
                            display: "inline-grid",
                            placeItems: "center",
                            flexShrink: 0,
                          }}
                        >
                          <span
                            style={{
                              width: "7px",
                              height: "7px",
                              borderRadius: "50%",
                              background: badgeColor,
                            }}
                          />
                        </span>
                        <h3 style={{ margin: 0 }}>{food.name}</h3>
                        {food.category && (
                          <span
                            style={{
                              fontSize: "11px",
                              fontWeight: 700,
                              padding: "3px 8px",
                              borderRadius: "6px",
                              background: "#fff1ec",
                              color: "#ff5a36",
                            }}
                          >
                            {food.category}
                          </span>
                        )}
                      </div>

                      <p>{food.description}</p>
                      <strong>Rs. {food.price}</strong>

                      {!food.available && (
                        <p className="food-unavailable">Currently unavailable</p>
                      )}
                    </div>

                    <div className="food-action">
                      {!food.available ? (
                        <button className="add-food-btn" disabled>
                          Unavailable
                        </button>
                      ) : quantity === 0 ? (
                        <button
                          className="add-food-btn"
                          onClick={() => addToCart(food, restaurant)}
                        >
                          <Plus size={18} />
                          Add
                        </button>
                      ) : (
                        <div className="quantity-control">
                          <button onClick={() => decreaseQuantity(food.id)}>
                            <Minus size={17} />
                          </button>
                          <span>{quantity}</span>
                          <button onClick={() => increaseQuantity(food.id)}>
                            <Plus size={17} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section style={{ marginTop: "40px" }}>
          <div style={{ marginBottom: "18px" }}>
            <p className="menu-label">VERIFIED FEEDBACK</p>
            <h2 style={{ margin: "4px 0", color: "#202b3b" }}>
              Customer Reviews ({reviews.length})
            </h2>
            <p style={{ margin: 0, color: "#64748b", fontSize: "14px" }}>
              Ratings from verified QuickBite orders.
            </p>
          </div>

          {reviews.length === 0 ? (
            <div
              style={{
                background: "#ffffff",
                border: "1px solid #edf0f3",
                borderRadius: "16px",
                padding: "24px",
                color: "#64748b",
                fontSize: "14px",
              }}
            >
              No customer reviews yet. Order from {restaurant.name} and be the first to rate it!
            </div>
          ) : (
            <div style={{ display: "grid", gap: "14px" }}>
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  style={{
                    background: "#ffffff",
                    border: "1px solid #edf0f3",
                    borderRadius: "16px",
                    padding: "18px 20px",
                    boxShadow: "0 4px 14px rgba(15, 23, 42, 0.04)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "12px",
                      marginBottom: "8px",
                    }}
                  >
                    <div>
                      <strong style={{ color: "#202b3b", fontSize: "15px" }}>
                        {rev.userName}
                      </strong>
                      <span
                        style={{
                          marginLeft: "8px",
                          fontSize: "11px",
                          fontWeight: 700,
                          padding: "2px 8px",
                          borderRadius: "999px",
                          background: "#ecfdf3",
                          color: "#15803d",
                        }}
                      >
                        Verified Order
                      </span>
                    </div>

                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                        padding: "4px 10px",
                        borderRadius: "8px",
                        background: "#fff7ed",
                        color: "#d97706",
                        fontWeight: 700,
                        fontSize: "13px",
                      }}
                    >
                      <Star size={14} fill="#f59e0b" color="#f59e0b" />
                      {rev.rating}.0
                    </div>
                  </div>

                  {rev.comment && (
                    <p style={{ margin: "0 0 8px", color: "#334155", fontSize: "14px", lineHeight: 1.5 }}>
                      {rev.comment}
                    </p>
                  )}

                  <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                    {rev.createdAt
                      ? new Date(rev.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : ""}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>

      {totalItems > 0 && (
        <div className="restaurant-cart-bar">
          <div>
            <span>
              {totalItems} item{totalItems > 1 ? "s" : ""}
            </span>
            <strong>Added to cart</strong>
          </div>
          <button onClick={() => navigate("/cart")}>
            View Cart
            <ShoppingBag size={19} />
          </button>
        </div>
      )}
    </div>
  );
}

export default RestaurantPage;