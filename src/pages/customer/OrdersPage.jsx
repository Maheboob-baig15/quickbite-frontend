import DeliveryMap from "../../components/orders/DeliveryMap";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Package,
  Clock,
  ChefHat,
  Bike,
  CheckCircle2,
  XCircle,
  ChevronDown,
  CreditCard,
  RotateCcw,
  Star,
  X,
  Download,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import api from "../../services/api";
import { downloadOrderInvoice } from "../../services/invoice";
import "./OrdersPage.css";

function OrdersPage() {
  const { user } = useAuth();
  const { fetchCart } = useCart();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [orderDetailsMap, setOrderDetailsMap] = useState({});
  const [paymentMap, setPaymentMap] = useState({});

  const [reviewedOrderIds, setReviewedOrderIds] = useState([]);
  const [reviewModalOrderId, setReviewModalOrderId] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");

  useEffect(() => {
    const fetchReviewedOrders = async () => {
      if (!user?.userId) return;
      try {
        const res = await api.get("/reviews/my-orders");
        setReviewedOrderIds(res.data || []);
      } catch (err) {
        console.error("Failed to fetch reviewed orders:", err);
      }
    };
    fetchReviewedOrders();
  }, [user?.userId]);

  const openReviewModal = (orderId) => {
    setReviewModalOrderId(orderId);
    setReviewRating(5);
    setReviewComment("");
    setReviewError("");
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewModalOrderId) return;
    try {
      setSubmittingReview(true);
      setReviewError("");
      await api.post("/reviews", {
        orderId: reviewModalOrderId,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviewedOrderIds((prev) => [...prev, reviewModalOrderId]);
      setReviewModalOrderId(null);
      setReviewSuccess("Thanks! Your verified review has been published.");
      setTimeout(() => setReviewSuccess(""), 4000);
    } catch (err) {
      setReviewError(err.response?.data?.message || "Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const fetchOrders = async (isBackground = false) => {
    if (!user?.userId) return;
    try {
      if (!isBackground) setLoading(true);
      const response = await api.get(`/orders/user/${user.userId}`);
      setOrders(response.data || []);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    } finally {
      if (!isBackground) setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(false);
    const timer = setInterval(() => fetchOrders(true), 10000);
    return () => clearInterval(timer);
  }, [user?.userId]);

  useEffect(() => {
  const handleLiveUpdate = () => fetchOrders(true);
  window.addEventListener("quickbite:order-update", handleLiveUpdate);
  return () => window.removeEventListener("quickbite:order-update", handleLiveUpdate);
}, [user?.userId]);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusDetails = (status) => {
    switch (status) {
      case "CONFIRMED":
        return { icon: <CheckCircle2 size={18} />, className: "placed", text: "Confirmed" };
      case "PREPARING":
        return { icon: <ChefHat size={18} />, className: "preparing", text: "Preparing" };
      case "OUT_FOR_DELIVERY":
        return { icon: <Bike size={18} />, className: "on-the-way", text: "On the way" };
      case "DELIVERED":
        return { icon: <CheckCircle2 size={18} />, className: "delivered", text: "Delivered" };
      case "CANCELLED":
        return { icon: <XCircle size={18} />, className: "cancelled", text: "Cancelled" };
      default:
        return { icon: <Clock size={18} />, className: "placed", text: "Order placed" };
    }
  };

  const getStepLevel = (status) => {
    if (status === "PLACED" || status === "CONFIRMED") return 1;
    if (status === "PREPARING") return 2;
    if (status === "OUT_FOR_DELIVERY") return 3;
    if (status === "DELIVERED") return 4;
    return 0;
  };

  const toggleOrder = async (orderId) => {
    if (expandedOrder === orderId) {
      setExpandedOrder(null);
      return;
    }

    setExpandedOrder(orderId);

    if (!orderDetailsMap[orderId]) {
      try {
        const [detailsRes, paymentRes] = await Promise.allSettled([
          api.get(`/orders/${orderId}`),
          api.get(`/payments/order/${orderId}`),
        ]);

        if (detailsRes.status === "fulfilled") {
          setOrderDetailsMap((prev) => ({
            ...prev,
            [orderId]: detailsRes.value.data,
          }));
        }
        if (paymentRes.status === "fulfilled") {
          setPaymentMap((prev) => ({
            ...prev,
            [orderId]: paymentRes.value.data,
          }));
        }
      } catch (err) {
        console.error("Failed to fetch order details:", err);
      }
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      await api.put(`/orders/${orderId}/cancel`);
      await fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to cancel this order.");
    }
  };


  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState(null);

  const handleDownloadInvoice = async (orderId) => {
    try {
      setDownloadingInvoiceId(orderId);
      await downloadOrderInvoice(orderId);
    } catch (err) {
      console.error("Invoice download failed:", err);
      alert(err.response?.data?.message || "Failed to download invoice PDF.");
    } finally {
      setDownloadingInvoiceId(null);
    }
  };


  const handleReorder = async (orderId) => {
    const details = orderDetailsMap[orderId];
    if (!details?.items?.length) return;

    try {
      await Promise.all(
        details.items.map((item) =>
          api.post("/cart", {
            userId: user.userId,
            foodId: item.foodId,
            quantity: item.quantity,
          })
        )
      );
      await fetchCart();
      navigate("/cart");
    } catch (err) {
      console.error("Reorder failed:", err);
    }
  };

  const activeOrders = orders.filter(
    (o) => o.status !== "DELIVERED" && o.status !== "CANCELLED"
  );
  const pastOrders = orders.filter(
    (o) => o.status === "DELIVERED" || o.status === "CANCELLED"
  );

  return (
    <div className="orders-page">
      <div className="orders-container">
        <Link to="/profile" className="orders-back">
          <ArrowLeft size={18} />
          Back to profile
        </Link>

        <div className="orders-page-header">
          <div>
            <p className="orders-badge">ORDER HISTORY</p>
            <h1>My orders</h1>
            <p>Track your current orders and view your previous orders.</p>
          </div>

          <div className="orders-count">
            <Package size={20} />
            <span>{orders.length} Orders</span>
          </div>
        </div>

        {loading ? (
          <div className="active-order-card">Loading your orders...</div>
        ) : orders.length === 0 ? (
          <div className="active-order-card" style={{ textAlign: "center" }}>
            <h3>No orders yet</h3>
            <p style={{ margin: "10px 0 20px", color: "#7a8491" }}>
              Explore our restaurants and place your first QuickBite order!
            </p>
            <Link to="/" className="reorder-btn">
              Browse Restaurants
            </Link>
          </div>
        ) : (
          <>
            {/* ACTIVE ORDERS */}
            {activeOrders.length > 0 && (
              <section className="active-orders-section">
                <div className="orders-section-heading">
                  <h2>Current orders</h2>
                  <p>Live status of your active orders.</p>
                </div>

                <div className="orders-list">
                  {activeOrders.map((order) => {
                    const statusDetails = getStatusDetails(order.status);
                    const step = getStepLevel(order.status);
                    const canCancel =
                      order.status === "PLACED" ||
                      order.status === "CONFIRMED" ||
                      order.status === "PREPARING";

                    return (
                      <div className="active-order-card" key={order.orderId}>
                        <div className="active-order-top">
                          <div>
                            <span className="order-number">
                              ORDER #QB-{order.orderId}
                            </span>
                            <h3>QuickBite Order</h3>
                            <p>Ordered {formatDate(order.orderDate)}</p>
                          </div>

                          <div className={`order-status ${statusDetails.className}`}>
                            {statusDetails.icon}
                            {statusDetails.text}
                          </div>
                        </div>

                        <div className="order-tracking">
                          
                         

                          <div className={`tracking-step ${step >= 1 ? "completed" : ""}`}>
                            <div className="tracking-icon">
                              <CheckCircle2 size={18} />
                            </div>
                            <span>Confirmed</span>
                          </div>

                          <div className={`tracking-line ${step >= 2 ? "active" : ""}`} />

                          <div className={`tracking-step ${step >= 2 ? "completed" : ""}`}>
                            <div className="tracking-icon">
                              <ChefHat size={18} />
                            </div>
                            <span>Preparing</span>
                          </div>

                          <div className={`tracking-line ${step >= 3 ? "active" : ""}`} />

                          <div className={`tracking-step ${step >= 3 ? "completed" : ""}`}>
                            <div className="tracking-icon">
                              <Bike size={18} />
                            </div>
                            <span>On the way</span>
                          </div>

                          <div className={`tracking-line ${step >= 4 ? "active" : ""}`} />

                          <div className={`tracking-step ${step >= 4 ? "completed" : ""}`}>
                            <div className="tracking-icon">
                              <CheckCircle2 size={18} />
                            </div>
                            <span>Delivered</span>
                          </div>
                        </div>

                        {order.status === "OUT_FOR_DELIVERY" && (
                          <DeliveryMap orderId={order.orderId} />
                      )}


                        

                        <div className="active-order-footer">
                          <div>
                            <span>Total</span>
                            <strong className="order-total">
                              Rs. {order.totalAmount}
                            </strong>
                          </div>

                          <div style={{ alignItems: "flex-end", justifyContent: "center" }}>
                            {canCancel && (
                              <button
                                type="button"
                                onClick={() => handleCancelOrder(order.orderId)}
                                style={{
                                  padding: "10px 16px",
                                  borderRadius: "10px",
                                  background: "#fef2f2",
                                  color: "#dc2626",
                                  fontWeight: 700,
                                  fontSize: "13px",
                                }}
                              >
                                Cancel Order
                              </button>
                            )}
                          </div>

                          
                          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                            <button
                              type="button"
                              onClick={() => handleDownloadInvoice(order.orderId)}
                              disabled={downloadingInvoiceId === order.orderId}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "6px",
                                padding: "10px 14px",
                                borderRadius: "10px",
                                background: "#f8fafc",
                                border: "1px solid #cbd5e1",
                                color: "#334155",
                                fontWeight: 700,
                                fontSize: "13px",
                                cursor: "pointer",
                              }}
                            >
                              <Download size={15} />
                              {downloadingInvoiceId === order.orderId ? "Generating..." : "Invoice PDF"}
                            </button>

                            {canCancel && (
                              <button
                                type="button"
                                onClick={() => handleCancelOrder(order.orderId)}
                                style={{
                                  padding: "10px 16px",
                                  borderRadius: "10px",
                                  background: "#fef2f2",
                                  color: "#dc2626",
                                  fontWeight: 700,
                                  fontSize: "13px",
                                  cursor: "pointer",
                                }}
                              >
                                Cancel Order
                              </button>
                            )}
                          </div>



                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* ALL / PREVIOUS ORDERS */}
            {pastOrders.length > 0 && (
              <section className="order-history-section">
                <div className="orders-section-heading">
                  <h2>Previous orders</h2>
                  <p>View details of your completed or cancelled orders.</p>
                </div>

                <div className="orders-list">
                  {pastOrders.map((order) => {
                    const statusDetails = getStatusDetails(order.status);
                    const isExpanded = expandedOrder === order.orderId;
                    const details = orderDetailsMap[order.orderId];
                    const payment = paymentMap[order.orderId];

                    return (
                      <div className="order-history-card" key={order.orderId}>
                        <div className="order-history-main">
                          <div className="order-package-icon">
                            <Package size={22} />
                          </div>

                          <div className="order-history-info">
                            <div className="order-history-title">
                              <div>
                                <span>#QB-{order.orderId}</span>
                                <h3>QuickBite Order</h3>
                              </div>
                              <div className={`order-status ${statusDetails.className}`}>
                                {statusDetails.icon}
                                {statusDetails.text}
                              </div>
                            </div>
                            <p>{formatDate(order.orderDate)}</p>

                            {order.status === "DELIVERED" && (
                              <div style={{ marginTop: "8px" }}>
                                {reviewedOrderIds.includes(order.orderId) ? (
                                  <span
                                    style={{
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: "5px",
                                      padding: "4px 10px",
                                      borderRadius: "999px",
                                      background: "#ecfdf3",
                                      color: "#15803d",
                                      fontSize: "12px",
                                      fontWeight: 700,
                                    }}
                                  >
                                    <CheckCircle2 size={14} />
                                    Reviewed
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => openReviewModal(order.orderId)}
                                    style={{
                                      display: "inline-flex",
                                      alignItems: "center",
                                      gap: "6px",
                                      padding: "6px 12px",
                                      borderRadius: "8px",
                                      background: "#fff1ec",
                                      border: "1px solid #ffd5c8",
                                      color: "#ff5a36",
                                      fontSize: "12px",
                                      fontWeight: 700,
                                      cursor: "pointer",
                                    }}
                                  >
                                    <Star size={14} fill="currentColor" />
                                    Rate & Review
                                  </button>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="order-history-price">
                            <strong>Rs. {order.totalAmount}</strong>
                            <span>Total paid</span>
                          </div>

                          <button
                            type="button"
                            className={
                              isExpanded
                                ? "expand-order-btn active"
                                : "expand-order-btn"
                            }
                            onClick={() => toggleOrder(order.orderId)}
                          >
                            <ChevronDown size={20} />
                          </button>
                        </div>

                        {isExpanded && (
                          <div className="order-details-panel">
                            {!details ? (
                              <p>Loading order items...</p>
                            ) : (
                              <>
                                <div className="order-details-grid">
                                  <div className="order-detail-block">
                                    <h4>Order items</h4>
                                    {details.items.map((item) => (
                                      <div
                                        className="order-detail-item"
                                        key={item.foodId}
                                      >
                                        <div>
                                          <strong>{item.foodName}</strong>
                                          <span>Qty: {item.quantity}</span>
                                        </div>
                                        <strong>Rs. {item.totalPrice}</strong>
                                      </div>
                                    ))}
                                  </div>

                                  <div className="order-detail-block">
                                    <h4>Payment details</h4>
                                    <div className="detail-with-icon">
                                      <CreditCard size={18} />
                                      <span>
                                        {payment
                                          ? `${payment.paymentMethod} (${payment.status})`
                                          : "Paid"}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                               <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "14px" }}>
                                  <button
                                    type="button"
                                    className="reorder-btn"
                                    onClick={() => handleReorder(order.orderId)}
                                  >
                                    <RotateCcw size={18} />
                                    Reorder
                                  </button>

                                  {order.status !== "CANCELLED" && (
                                    <button
                                      type="button"
                                      onClick={() => handleDownloadInvoice(order.orderId)}
                                      disabled={downloadingInvoiceId === order.orderId}
                                      style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        gap: "8px",
                                        padding: "12px 18px",
                                        borderRadius: "12px",
                                        background: "#ffffff",
                                        border: "1px solid #cbd5e1",
                                        color: "#202b3b",
                                        fontWeight: 700,
                                        fontSize: "14px",
                                        cursor: "pointer",
                                      }}
                                    >
                                      <Download size={17} />
                                      {downloadingInvoiceId === order.orderId
                                        ? "Generating PDF..."
                                        : "Download Invoice (PDF)"}
                                    </button>
                                  )}
                                </div>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}
      </div>

      {reviewSuccess && (
        <div
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            background: "#15803d",
            color: "#ffffff",
            padding: "12px 18px",
            borderRadius: "12px",
            fontWeight: 700,
            fontSize: "14px",
            boxShadow: "0 12px 30px rgba(0,0,0,0.18)",
            zIndex: 1100,
          }}
        >
          {reviewSuccess}
        </div>
      )}

      {reviewModalOrderId && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.55)",
            display: "grid",
            placeItems: "center",
            zIndex: 1200,
            padding: "16px",
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "20px",
              padding: "24px",
              width: "100%",
              maxWidth: "430px",
              boxShadow: "0 20px 50px rgba(0,0,0,0.2)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "14px",
              }}
            >
              <div>
                <h2 style={{ margin: 0, fontSize: "20px", color: "#202b3b" }}>
                  Rate Order #QB-{reviewModalOrderId}
                </h2>
                <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#64748b" }}>
                  Share your experience to help other foodies.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewModalOrderId(null)}
                style={{ background: "transparent", color: "#64748b", cursor: "pointer" }}
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmitReview}
              style={{ display: "flex", flexDirection: "column", gap: "16px" }}
            >
              <div style={{ display: "flex", gap: "8px", justifyContent: "center", padding: "8px 0" }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setReviewRating(star)}
                    style={{
                      background: "transparent",
                      border: "none",
                      cursor: "pointer",
                      padding: "4px",
                      color: star <= reviewRating ? "#f59e0b" : "#cbd5e1",
                    }}
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      size={32}
                      fill={star <= reviewRating ? "#f59e0b" : "none"}
                    />
                  </button>
                ))}
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "13px",
                    fontWeight: 700,
                    color: "#334155",
                    marginBottom: "6px",
                  }}
                >
                  Write a review (optional)
                </label>
                <textarea
                  rows="3"
                  placeholder="How was the taste, packaging, and delivery?"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "11px 14px",
                    borderRadius: "10px",
                    border: "1px solid #dce1e7",
                    fontSize: "14px",
                    resize: "vertical",
                  }}
                />
              </div>

              {reviewError && (
                <p style={{ margin: 0, color: "#dc2626", fontSize: "13px", fontWeight: 600 }}>
                  {reviewError}
                </p>
              )}

              <button
                type="submit"
                disabled={submittingReview}
                style={{
                  height: "46px",
                  borderRadius: "12px",
                  background: "#ff5a36",
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: "15px",
                  cursor: "pointer",
                }}
              >
                {submittingReview ? "Submitting..." : "Submit Verified Review"}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default OrdersPage;