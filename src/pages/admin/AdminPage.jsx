import { useEffect, useState } from "react";
import {
  Package,
  Store,
  UtensilsCrossed,
  Trash2,
  RefreshCw,
  Tag,
  BarChart3,
} from "lucide-react";
import api from "../../services/api";
import "./AdminPage.css";
import AnalyticsDashboard from "../../components/admin/AnalyticsDashboard";

function AdminPage({ mode = "admin" }) {
  const isPartner = mode === "partner";
  const [activeTab, setActiveTab] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState("");
  const [foods, setFoods] = useState([]);
  const [message, setMessage] = useState({ type: "", text: "" });
  

  /* =========================
     FORM STATES
  ========================= */
  const [restaurantForm, setRestaurantForm] = useState({
    name: "",
    cuisineType: "",
    description: "",
    address: "",
    phone: "",
    rating: "4.5",
    deliveryTime: "25-35 min",
    imageUrl: "",
  });

  const [foodForm, setFoodForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "Biryani",
    veg: true,
    imageUrl: "",
  });


  const [coupons, setCoupons] = useState([]);
  const [couponForm, setCouponForm] = useState({
    code: "",
    description: "",
    discountType: "FLAT",
    discountValue: "",
    minOrderAmount: "199",
    maxDiscountAmount: "",
    expiryDate: "2026-12-31",
  });

  const loadCoupons = async () => {
    if (isPartner) return;
    try {
      const res = await api.get("/coupons");
      setCoupons(res.data || []);
    } catch (err) {
      console.error("Failed to load coupons:", err);
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      await api.post("/coupons", {
        code: couponForm.code.trim().toUpperCase(),
        description: couponForm.description.trim(),
        discountType: couponForm.discountType,
        discountValue: Number(couponForm.discountValue),
        minOrderAmount: Number(couponForm.minOrderAmount) || 0,
        maxDiscountAmount: couponForm.maxDiscountAmount
          ? Number(couponForm.maxDiscountAmount)
          : null,
        expiryDate: couponForm.expiryDate || null,
      });
      showMessage("success", `Promo code ${couponForm.code.toUpperCase()} created!`);
      setCouponForm({
        code: "",
        description: "",
        discountType: "FLAT",
        discountValue: "",
        minOrderAmount: "199",
        maxDiscountAmount: "",
        expiryDate: "2026-12-31",
      });
      await loadCoupons();
    } catch (err) {
      showMessage("error", err.response?.data?.message || "Failed to create coupon.");
    }
  };

  const handleToggleCoupon = async (id) => {
    try {
      await api.patch(`/coupons/${id}/toggle`);
      await loadCoupons();
    } catch (err) {
      showMessage("error", "Failed to toggle coupon.");
    }
  };

  const handleDeleteCoupon = async (id) => {
    try {
      await api.delete(`/coupons/${id}`);
      showMessage("success", "Coupon deleted.");
      await loadCoupons();
    } catch (err) {
      showMessage("error", "Failed to delete coupon.");
    }
  };




  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 3500);
  };

  /* =========================
     DATA FETCHERS
  ========================= */
  const loadOrders = async () => {
  try {
    setLoadingOrders(true);
    const res = await api.get("/orders");
    setOrders(res.data || []);
  } catch (err) {
    console.error("Failed to load orders:", err);
    showMessage(
      "error",
      `Failed to load orders (${err.response?.status || "Network Error"}): ${
        err.response?.data?.message || "Check if Spring Boot restarted with GET /api/orders"
      }`
    );
  } finally {
    setLoadingOrders(false);
  }
};

const loadRestaurants = async () => {
  try {
    const res = await api.get("/restaurants/my");
    const list = res.data || [];
    setRestaurants(list);
    if (list.length > 0 && !selectedRestaurantId) {
      setSelectedRestaurantId(String(list[0].id));
    } 
  } catch (err) {
    console.error("Failed to load restaurants:", err);
    showMessage(
      "error",
      `Failed to load restaurants (${err.response?.status || "Error"}): ${
        err.response?.data?.message || "Please restart Spring Boot."
      }`
    );
  }
};

  const loadFoods = async (restId) => {
    if (!restId) {
      setFoods([]);
      return;
    }
    try {
      const res = await api.get(`/foods/restaurant/${restId}`);
      setFoods(res.data || []);
    } catch (err) {
      console.error("Failed to load foods:", err);
    }
  };

  useEffect(() => {
    loadOrders();
    loadRestaurants();
    loadCoupons();
  }, [mode]);

  useEffect(() => {
  const handleLiveUpdate = () => loadOrders();
  window.addEventListener("quickbite:order-update", handleLiveUpdate);
  return () => window.removeEventListener("quickbite:order-update", handleLiveUpdate);
}, []);

  useEffect(() => {
    if (selectedRestaurantId) {
      loadFoods(selectedRestaurantId);
    }
  }, [selectedRestaurantId]);

  /* =========================
     ORDER STATUS WORKFLOW
  ========================= */
  const getNextStatus = (currentStatus) => {
    if (currentStatus === "PLACED") return { status: "CONFIRMED", label: "Confirm Order" };
    if (currentStatus === "CONFIRMED") return { status: "PREPARING", label: "Start Preparing" };
    if (currentStatus === "PREPARING") return { status: "OUT_FOR_DELIVERY", label: "Out for Delivery" };
    if (currentStatus === "OUT_FOR_DELIVERY") return { status: "DELIVERED", label: "Mark Delivered" };
    return null;
  };

  const handleUpdateOrderStatus = async (orderId, nextStatus) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status: nextStatus });
      showMessage("success", `Order #QB-${orderId} updated to ${nextStatus}`);
      await loadOrders();
    } catch (err) {
      showMessage(
        "error",
        err.response?.data?.message || "Failed to update order status."
      );
    }
  };

  /* =========================
     RESTAURANT ACTIONS
  ========================= */
  const handleCreateRestaurant = async (e) => {
    e.preventDefault();
    try {
      await api.post("/restaurants", {
        ...restaurantForm,
        rating: Number(restaurantForm.rating) || 4.5,
      });
      showMessage(
        "success",
       isPartner
        ? "Restaurant submitted! Waiting for Admin approval."
        : "Restaurant added and live!"
       );
      setRestaurantForm({
        name: "",
        cuisineType: "",
        description: "",
        address: "",
        phone: "",
        rating: "4.5",
        deliveryTime: "25-35 min",
        imageUrl: "",
      });
      await loadRestaurants();
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      showMessage(
        "error",
        apiErrors
          ? Object.values(apiErrors).join(" ")
          : err.response?.data?.message || "Failed to create restaurant."
      );
    }
  };

  const handleDeleteRestaurant = async (id) => {
    try {
      await api.delete(`/restaurants/${id}`);
      showMessage("success", "Restaurant deleted.");
      await loadRestaurants();
    } catch (err) {
      showMessage("error", "Cannot delete restaurant (it may have dishes or orders).");
    }
  };

  const handleToggleApproval = async (rest) => {
  try {
    await api.patch(`/restaurants/${rest.id}/approve`, {
      active: !rest.active,
    });
    showMessage(
      "success",
      !rest.active
        ? `${rest.name} is now APPROVED and live for customers!`
        : `${rest.name} has been suspended.`
    );
    await loadRestaurants();
  } catch (err) {
    showMessage(
      "error",
      err.response?.data?.message || "Failed to update approval status."
    );
  }
};

  /* =========================
     FOOD ACTIONS
  ========================= */
  const handleCreateFood = async (e) => {
    e.preventDefault();
    if (!selectedRestaurantId) {
      showMessage("error", "Please select a restaurant first.");
      return;
    }

    try {
      await api.post("/foods", {
        name: foodForm.name.trim(),
        description: foodForm.description.trim(),
        price: Number(foodForm.price),
        category: foodForm.category,
        veg: foodForm.veg,
        imageUrl: foodForm.imageUrl.trim() || null,
        restaurantId: Number(selectedRestaurantId),
      });
      showMessage("success", "Dish added to menu!");
      setFoodForm({
        name: "",
        description: "",
        price: "",
        category: foodForm.category,
        veg: true,
        imageUrl: "",
      });
      await loadFoods(selectedRestaurantId);
    } catch (err) {
      showMessage(
        "error",
        err.response?.data?.message || "Failed to add dish."
      );
    }
  };

  const handleToggleAvailability = async (food) => {
    try {
      await api.patch(`/foods/${food.id}/availability`, {
        available: !food.available,
      });
      await loadFoods(selectedRestaurantId);
    } catch (err) {
      showMessage("error", "Failed to update availability.");
    }
  };

  const handleDeleteFood = async (foodId) => {
    try {
      await api.delete(`/foods/${foodId}`);
      showMessage("success", "Dish removed.");
      await loadFoods(selectedRestaurantId);
    } catch (err) {
      showMessage("error", "Cannot delete dish (it may be linked to past orders).");
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-container">
        <div className="admin-header">
          <div>
            <p className="admin-badge">
              {isPartner ? "RESTAURANT PARTNER PANEL" : "SUPER ADMIN PANEL"}
            </p>
            <h1>
              {isPartner ? "My Restaurant Dashboard" : "QuickBite Control Center"}
            </h1>
          </div>

          <div className="admin-tabs">
            <button
              type="button"
              className={`admin-tab ${activeTab === "orders" ? "active" : ""}`}
              onClick={() => setActiveTab("orders")}
            >

            <button
              type="button"
              className={`admin-tab ${activeTab === "analytics" ? "active" : ""}`}
              onClick={() => setActiveTab("analytics")}
            >
              <BarChart3 size={17} />
              Analytics
            </button>


              <Package size={17} />
              Orders ({orders.length})
            </button>
            <button
              type="button"
              className={`admin-tab ${activeTab === "restaurants" ? "active" : ""}`}
              onClick={() => setActiveTab("restaurants")}
            >
              <Store size={17} />
              Restaurants ({restaurants.length})
            </button>
            <button
              type="button"
              className={`admin-tab ${activeTab === "foods" ? "active" : ""}`}
              onClick={() => setActiveTab("foods")}
            >
              <UtensilsCrossed size={17} />
              Menu Items
            </button>

            {!isPartner && (
              <button
                type="button"
                className={`admin-tab ${activeTab === "coupons" ? "active" : ""}`}
                onClick={() => setActiveTab("coupons")}
              >
                <Tag size={17} />
                Coupons ({coupons.length})
              </button>
            )}


          </div>
        </div>

        {message.text && (
          <div className={`admin-msg ${message.type}`}>{message.text}</div>
        )}




        {activeTab === "analytics" && (
          <AnalyticsDashboard isPartner={isPartner} />
        )}

        {/* =========================
            TAB 1: LIVE ORDERS
        ========================= */}
        {activeTab === "orders" && (
          <div className="admin-card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "18px",
              }}
            >
              <h2 style={{ margin: 0 }}>Incoming Customer Orders</h2>
              <button
                type="button"
                className="status-btn secondary"
                onClick={loadOrders}
                disabled={loadingOrders}
                style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                >
                <RefreshCw size={15} />
                {loadingOrders ? "Refreshing..." : "Refresh"}
                </button>
            </div>

            {orders.length === 0 ? (
              <p style={{ color: "#64748b" }}>No orders placed yet.</p>
            ) : (
              <div className="admin-list">
                {orders.map((order) => {
                  const next = getNextStatus(order.status);
                  return (
                    <div className="admin-list-item" key={order.orderId}>
                      <div className="admin-item-left">
                        <div className="admin-thumb">📦</div>
                        <div>
                          <h3>
                            Order #QB-{order.orderId} — Rs. {order.totalAmount}
                          </h3>
                          <p>
                            User #{order.userId} •{" "}
                            {order.orderDate
                              ? new Date(order.orderDate).toLocaleString("en-IN")
                              : ""}
                          </p>
                        </div>
                      </div>

                      <div className="admin-actions">
                        <span className={`status-pill ${order.status}`}>
                          {order.status.replaceAll("_", " ")}
                        </span>

                        {next && (
                          <button
                            type="button"
                            className="status-btn"
                            onClick={() =>
                              handleUpdateOrderStatus(order.orderId, next.status)
                            }
                          >
                            {next.label}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* =========================
            TAB 2: RESTAURANTS
        ========================= */}
        {activeTab === "restaurants" && (
          <div className="admin-grid">
            <div className="admin-card">
              <h2>Add New Restaurant</h2>
              <form className="admin-form" onSubmit={handleCreateRestaurant}>
                <div className="admin-field">
                  <label>Restaurant Name</label>
                  <input
                    type="text"
                    placeholder="e.g., Domino's Pizza"
                    value={restaurantForm.name}
                    onChange={(e) =>
                      setRestaurantForm({ ...restaurantForm, name: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="admin-field">
                  <label>Cuisine Type</label>
                  <input
                    type="text"
                    placeholder="e.g., Pizza, Italian"
                    value={restaurantForm.cuisineType}
                    onChange={(e) =>
                      setRestaurantForm({
                        ...restaurantForm,
                        cuisineType: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="admin-field">
                  <label>Description</label>
                  <textarea
                    rows="2"
                    placeholder="Short description..."
                    value={restaurantForm.description}
                    onChange={(e) =>
                      setRestaurantForm({
                        ...restaurantForm,
                        description: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="admin-field">
                  <label>Address</label>
                  <input
                    type="text"
                    placeholder="e.g., Indiranagar, Bangalore"
                    value={restaurantForm.address}
                    onChange={(e) =>
                      setRestaurantForm({
                        ...restaurantForm,
                        address: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div className="admin-row">
                  <div className="admin-field">
                    <label>Phone (10 digits)</label>
                    <input
                      type="text"
                      placeholder="9876543210"
                      value={restaurantForm.phone}
                      onChange={(e) =>
                        setRestaurantForm({
                          ...restaurantForm,
                          phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                        })
                      }
                      required
                    />
                  </div>
                  <div className="admin-field">
                    <label>Delivery Time</label>
                    <input
                      type="text"
                      placeholder="25-35 min"
                      value={restaurantForm.deliveryTime}
                      onChange={(e) =>
                        setRestaurantForm({
                          ...restaurantForm,
                          deliveryTime: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="admin-row">
                  <div className="admin-field">
                    <label>Rating</label>
                    <input
                      type="number"
                      step="0.1"
                      min="1"
                      max="5"
                      value={restaurantForm.rating}
                      onChange={(e) =>
                        setRestaurantForm({
                          ...restaurantForm,
                          rating: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Image URL (optional)</label>
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      value={restaurantForm.imageUrl}
                      onChange={(e) =>
                        setRestaurantForm({
                          ...restaurantForm,
                          imageUrl: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <button type="submit" className="admin-submit">
                  Add Restaurant
                </button>
              </form>
            </div>

            <div className="admin-card">
              <h2>All Restaurants</h2>
              <div className="admin-list">
                {restaurants.map((rest) => (
                  <div className="admin-list-item" key={rest.id}>
                    <div className="admin-item-left">
                      {rest.imageUrl ? (
                        <img
                          src={rest.imageUrl}
                          alt={rest.name}
                          className="admin-thumb"
                        />
                      ) : (
                        <div className="admin-thumb">🍽️</div>
                      )}
                      <div>
                        <h3>{rest.name}</h3>
                        <p>
                          {rest.cuisineType} • {rest.address} • ⭐ {rest.rating}
                        </p>
                      </div>
                    </div>

                    <div className="admin-actions">
                      <span
                        className={`status-pill ${rest.active ? "DELIVERED" : ""}`}
                        style={
                          rest.active
                            ? undefined
                            : { background: "#fff7ed", color: "#c2410c" }
                        }
                      >
                        {rest.active ? "Approved" : "Pending Approval"}
                      </span>

                      {!isPartner && (
                        <button
                          type="button"
                          className={`status-btn ${rest.active ? "secondary" : ""}`}
                          onClick={() => handleToggleApproval(rest)}
                        >
                          {rest.active ? "Suspend" : "Approve"}
                        </button>
                      )}

                      <button
                        type="button"
                        className="status-btn danger"
                        onClick={() => handleDeleteRestaurant(rest.id)}
                        title="Delete restaurant"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =========================
            TAB 3: MENU ITEMS (FOODS)
        ========================= */}
        {activeTab === "foods" && (
          <div className="admin-grid">
            <div className="admin-card">
              <h2>Add Dish to Menu</h2>
              <form className="admin-form" onSubmit={handleCreateFood}>
                <div className="admin-field">
                  <label>Select Restaurant</label>
                  <select
                    value={selectedRestaurantId}
                    onChange={(e) => setSelectedRestaurantId(e.target.value)}
                    required
                  >
                    {restaurants.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-field">
                  <label>Dish Name</label>
                  <input
                    type="text"
                    placeholder="e.g., Paneer Tikka Pizza"
                    value={foodForm.name}
                    onChange={(e) =>
                      setFoodForm({ ...foodForm, name: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="admin-field">
                  <label>Description</label>
                  <textarea
                    rows="2"
                    placeholder="Ingredients & taste..."
                    value={foodForm.description}
                    onChange={(e) =>
                      setFoodForm({ ...foodForm, description: e.target.value })
                    }
                  />
                </div>

                <div className="admin-row">
                  <div className="admin-field">
                    <label>Price (Rs.)</label>
                    <input
                      type="number"
                      min="1"
                      placeholder="299"
                      value={foodForm.price}
                      onChange={(e) =>
                        setFoodForm({ ...foodForm, price: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="admin-field">
                    <label>Category</label>
                    <select
                      value={foodForm.category}
                      onChange={(e) =>
                        setFoodForm({ ...foodForm, category: e.target.value })
                      }
                    >
                      {["Biryani", "Pizza", "Burgers", "Indian", "Drinks", "Healthy", "Desserts"].map(
                        (cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </div>

                <div className="admin-row">
                  <div className="admin-field">
                    <label>Diet Type</label>
                    <select
                      value={foodForm.veg ? "veg" : "nonveg"}
                      onChange={(e) =>
                        setFoodForm({
                          ...foodForm,
                          veg: e.target.value === "veg",
                        })
                      }
                    >
                      <option value="veg">Veg</option>
                      <option value="nonveg">Non-Veg</option>
                    </select>
                  </div>
                  <div className="admin-field">
                    <label>Image URL (optional)</label>
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      value={foodForm.imageUrl}
                      onChange={(e) =>
                        setFoodForm({ ...foodForm, imageUrl: e.target.value })
                      }
                    />
                  </div>
                </div>

                <button type="submit" className="admin-submit">
                  Add Dish
                </button>
              </form>
            </div>

            <div className="admin-card">
              <h2>Current Menu</h2>
              {foods.length === 0 ? (
                <p style={{ color: "#64748b" }}>No dishes added for this restaurant yet.</p>
              ) : (
                <div className="admin-list">
                  {foods.map((food) => (
                    <div className="admin-list-item" key={food.id}>
                      <div className="admin-item-left">
                        {food.imageUrl ? (
                          <img
                            src={food.imageUrl}
                            alt={food.name}
                            className="admin-thumb"
                          />
                        ) : (
                          <div className="admin-thumb">🍲</div>
                        )}
                        <div>
                          <h3>
                            {food.name} — Rs. {food.price}
                          </h3>
                          <p>
                            {food.veg ? "Veg" : "Non-Veg"} •{" "}
                            {food.category || "General"}
                          </p>
                        </div>
                      </div>

                      <div className="admin-actions">
                        <button
                          type="button"
                          className={`status-btn ${food.available ? "secondary" : "danger"}`}
                          onClick={() => handleToggleAvailability(food)}
                        >
                          {food.available ? "Available" : "Unavailable"}
                        </button>
                        <button
                          type="button"
                          className="status-btn danger"
                          onClick={() => handleDeleteFood(food.id)}
                          title="Delete dish"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}


        {/* =========================
            TAB 4: PROMO COUPONS (ADMIN ONLY)
        ========================= */}
        {!isPartner && activeTab === "coupons" && (
          <div className="admin-grid">
            <div className="admin-card">
              <h2>Create Promo Code</h2>
              <form className="admin-form" onSubmit={handleCreateCoupon}>
                <div className="admin-field">
                  <label>Coupon Code</label>
                  <input
                    type="text"
                    placeholder="e.g., SAVE100"
                    value={couponForm.code}
                    onChange={(e) =>
                      setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })
                    }
                    required
                  />
                </div>

                <div className="admin-field">
                  <label>Description</label>
                  <input
                    type="text"
                    placeholder="e.g., Flat Rs. 100 off above Rs. 499"
                    value={couponForm.description}
                    onChange={(e) =>
                      setCouponForm({ ...couponForm, description: e.target.value })
                    }
                  />
                </div>

                <div className="admin-row">
                  <div className="admin-field">
                    <label>Discount Type</label>
                    <select
                      value={couponForm.discountType}
                      onChange={(e) =>
                        setCouponForm({ ...couponForm, discountType: e.target.value })
                      }
                    >
                      <option value="FLAT">Flat (Rs.)</option>
                      <option value="PERCENTAGE">Percentage (%)</option>
                    </select>
                  </div>
                  <div className="admin-field">
                    <label>Value ({couponForm.discountType === "PERCENTAGE" ? "%" : "Rs."})</label>
                    <input
                      type="number"
                      min="1"
                      placeholder="50"
                      value={couponForm.discountValue}
                      onChange={(e) =>
                        setCouponForm({ ...couponForm, discountValue: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>

                <div className="admin-row">
                  <div className="admin-field">
                    <label>Min Order (Rs.)</label>
                    <input
                      type="number"
                      min="0"
                      value={couponForm.minOrderAmount}
                      onChange={(e) =>
                        setCouponForm({ ...couponForm, minOrderAmount: e.target.value })
                      }
                    />
                  </div>
                  <div className="admin-field">
                    <label>Max Discount Cap (Optional)</label>
                    <input
                      type="number"
                      min="0"
                      placeholder="120"
                      value={couponForm.maxDiscountAmount}
                      onChange={(e) =>
                        setCouponForm({ ...couponForm, maxDiscountAmount: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="admin-field">
                  <label>Expiry Date</label>
                  <input
                    type="date"
                    value={couponForm.expiryDate}
                    onChange={(e) =>
                      setCouponForm({ ...couponForm, expiryDate: e.target.value })
                    }
                  />
                </div>

                <button type="submit" className="admin-submit">
                  Create Coupon
                </button>
              </form>
            </div>

            <div className="admin-card">
              <h2>All Promo Codes</h2>
              {coupons.length === 0 ? (
                <p style={{ color: "#64748b" }}>No promo codes created yet.</p>
              ) : (
                <div className="admin-list">
                  {coupons.map((c) => (
                    <div className="admin-list-item" key={c.id}>
                      <div className="admin-item-left">
                        <div className="admin-thumb">🏷️</div>
                        <div>
                          <h3>
                            {c.code} —{" "}
                            {c.discountType === "PERCENTAGE"
                              ? `${c.discountValue}% OFF`
                              : `Rs. ${c.discountValue} OFF`}
                          </h3>
                          <p>
                            {c.description || "Promo offer"} • Min Rs. {c.minOrderAmount || 0}
                            {c.expiryDate ? ` • Exp: ${c.expiryDate}` : ""}
                          </p>
                        </div>
                      </div>

                      <div className="admin-actions">
                        <button
                          type="button"
                          className={`status-btn ${c.active ? "secondary" : "danger"}`}
                          onClick={() => handleToggleCoupon(c.id)}
                        >
                          {c.active ? "Active" : "Paused"}
                        </button>
                        <button
                          type="button"
                          className="status-btn danger"
                          onClick={() => handleDeleteCoupon(c.id)}
                          title="Delete coupon"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}


      </div>
    </div>
  );
}

export default AdminPage;