import { useEffect, useRef, useState } from "react";
import { Navigation, Square, CheckCircle2, RefreshCw, MapPin } from "lucide-react";
import api from "../../services/api";

function DeliveryPartnerPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trackingOrderId, setTrackingOrderId] = useState(null);
  const [coords, setCoords] = useState(null);
  const [statusMsg, setStatusMsg] = useState("");
  const watchIdRef = useRef(null);

  const loadDeliveryOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get("/orders");
      const activeDeliveries = (res.data || []).filter(
        (o) => o.status === "OUT_FOR_DELIVERY"
      );
      setOrders(activeDeliveries);
    } catch (err) {
      console.error("Failed to load delivery orders:", err);
      setStatusMsg("Failed to load active deliveries.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeliveryOrders();
    return () => stopTracking();
  }, []);

  const stopTracking = () => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setTrackingOrderId(null);
  };

  const startLiveGps = (orderId) => {
    if (!navigator.geolocation) {
      setStatusMsg("Geolocation is not supported by this browser.");
      return;
    }

    stopTracking();
    setTrackingOrderId(orderId);
    setStatusMsg(`Starting live GPS for Order #QB-${orderId}...`);

    watchIdRef.current = navigator.geolocation.watchPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setCoords({ lat, lng });

        try {
          await api.put(`/orders/${orderId}/location`, { lat, lng });
          setStatusMsg(
            `Live GPS active for #QB-${orderId} (${lat.toFixed(5)}, ${lng.toFixed(5)})`
          );
        } catch (err) {
          console.error("Failed to send GPS:", err);
          setStatusMsg("Could not send GPS coordinates to server.");
        }
      },
      (err) => {
        console.error("GPS Error:", err);
        setStatusMsg(`GPS error: ${err.message}. Please allow Location access.`);
        stopTracking();
      },
      {
        enableHighAccuracy: true,
        maximumAge: 3000,
        timeout: 10000,
      }
    );
  };

  const handleMarkDelivered = async (orderId) => {
    if (trackingOrderId === orderId) {
      stopTracking();
    }
    try {
      await api.put(`/orders/${orderId}/status`, { status: "DELIVERED" });
      setStatusMsg(`Order #QB-${orderId} marked as DELIVERED!`);
      await loadDeliveryOrders();
    } catch (err) {
      setStatusMsg(
        err.response?.data?.message || "Failed to mark order as delivered."
      );
    }
  };

  return (
    <div
      style={{
        minHeight: "calc(100vh - 76px)",
        padding: "36px 20px 70px",
        background: "#f7f4f0",
      }}
    >
      <div style={{ maxWidth: "820px", margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginBottom: "24px",
          }}
        >
          <div>
            <p
              style={{
                color: "#ff5a36",
                fontSize: "12px",
                fontWeight: 800,
                letterSpacing: "1.6px",
                marginBottom: "4px",
              }}
            >
              LIVE RIDER GPS
            </p>
            <h1 style={{ fontSize: "30px", color: "#202b3b", margin: 0 }}>
              Delivery Partner Console
            </h1>
          </div>

          <button
            type="button"
            onClick={loadDeliveryOrders}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "10px 16px",
              borderRadius: "10px",
              background: "#ffffff",
              border: "1px solid #dce1e7",
              fontWeight: 700,
              color: "#334155",
              cursor: "pointer",
            }}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {statusMsg && (
          <div
            style={{
              padding: "12px 16px",
              borderRadius: "12px",
              background: trackingOrderId ? "#ecfdf3" : "#fff7ed",
              color: trackingOrderId ? "#15803d" : "#c2410c",
              border: `1px solid ${trackingOrderId ? "#bbf7d0" : "#fed7aa"}`,
              fontWeight: 600,
              fontSize: "14px",
              marginBottom: "18px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <MapPin size={16} />
            <span>{statusMsg}</span>
          </div>
        )}

        {loading ? (
          <div
            style={{
              background: "#ffffff",
              padding: "24px",
              borderRadius: "16px",
              color: "#64748b",
            }}
          >
            Loading active deliveries...
          </div>
        ) : orders.length === 0 ? (
          <div
            style={{
              background: "#ffffff",
              padding: "32px",
              borderRadius: "16px",
              textAlign: "center",
              color: "#64748b",
            }}
          >
            <h3 style={{ color: "#202b3b", marginBottom: "8px" }}>
              No orders Out for Delivery right now
            </h3>
            <p style={{ margin: 0 }}>
              Set an order to <strong>OUT FOR DELIVERY</strong> in your Partner/Admin
              Dashboard, then click Refresh here to stream your live GPS.
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {orders.map((order) => {
              const isTracking = trackingOrderId === order.orderId;
              return (
                <div
                  key={order.orderId}
                  style={{
                    background: "#ffffff",
                    borderRadius: "16px",
                    padding: "20px",
                    border: isTracking
                      ? "2px solid #22c55e"
                      : "1px solid #edf0f3",
                    boxShadow: "0 8px 24px rgba(15, 23, 42, 0.05)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "16px",
                  }}
                >
                  <div>
                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: 800,
                        color: "#ff5a36",
                      }}
                    >
                      ORDER #QB-{order.orderId}
                    </span>
                    <h3 style={{ margin: "4px 0", color: "#202b3b" }}>
                      Amount: Rs. {order.totalAmount}
                    </h3>
                    <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                      Customer #{order.userId}
                      {isTracking && coords
                        ? ` • Live GPS: ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`
                        : ""}
                    </p>
                  </div>

                  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                    {isTracking ? (
                      <button
                        type="button"
                        onClick={stopTracking}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          padding: "10px 16px",
                          borderRadius: "10px",
                          background: "#fef2f2",
                          color: "#dc2626",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        <Square size={15} />
                        Stop GPS
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startLiveGps(order.orderId)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          padding: "10px 16px",
                          borderRadius: "10px",
                          background: "#ff5a36",
                          color: "#ffffff",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        <Navigation size={15} />
                        Start Live GPS
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleMarkDelivered(order.orderId)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "10px 16px",
                        borderRadius: "10px",
                        background: "#ecfdf3",
                        color: "#15803d",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      <CheckCircle2 size={15} />
                      Mark Delivered
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default DeliveryPartnerPage;