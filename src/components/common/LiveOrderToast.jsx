import { useEffect, useState } from "react";
import { Bell, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { createOrderSocket } from "../../services/socket";

function LiveOrderToast() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!user?.userId) return;

    const role = (user.role || "").toUpperCase();
    const isAdminOrPartner = role === "ADMIN" || role === "RESTAURANT_OWNER";

    const client = createOrderSocket({
      userId: user.userId,
      isAdminOrPartner,
      onEvent: (event) => {
        // Always notify OrdersPage and AdminPage to refresh data immediately
        window.dispatchEvent(
          new CustomEvent("quickbite:order-update", { detail: event })
        );

        // Only show "New Order Received" popup to Admin & Restaurant Partners
        if (event.eventType === "ORDER_PLACED" && event.channel !== "admin") {
          return;
        }

        // Avoid showing duplicate toasts if Admin places their own test order
        if (
          event.channel === "admin" &&
          event.userId === user.userId &&
          event.eventType !== "ORDER_PLACED"
        ) {
          return;
        }

        // Notify OrdersPage and AdminPage to refresh immediately
        window.dispatchEvent(
          new CustomEvent("quickbite:order-update", { detail: event })
        );

        const targetRoute =
          event.channel === "admin"
            ? role === "ADMIN"
              ? "/admin"
              : "/partner"
            : "/orders";

        setToast({
          id: Date.now(),
          title:
            event.eventType === "ORDER_PLACED"
              ? "New Order Received"
              : "Live Order Update",
          message: event.message || `Order #QB-${event.orderId} updated`,
          route: targetRoute,
        });
      },
    });

    return () => {
      client.deactivate();
    };
  }, [user?.userId, user?.role]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: "24px",
        right: "24px",
        zIndex: 2000,
        maxWidth: "360px",
        width: "calc(100% - 32px)",
        background: "#1e293b",
        color: "#ffffff",
        borderRadius: "16px",
        padding: "16px 18px",
        boxShadow: "0 18px 40px rgba(15, 23, 42, 0.28)",
        borderLeft: "4px solid #ff5a36",
        display: "flex",
        alignItems: "flex-start",
        gap: "12px",
      }}
    >
      <div
        style={{
          width: "36px",
          height: "36px",
          borderRadius: "10px",
          background: "rgba(255, 90, 54, 0.18)",
          color: "#ff5a36",
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
        }}
      >
        <Bell size={18} />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <strong style={{ display: "block", fontSize: "14px", marginBottom: "3px" }}>
          {toast.title}
        </strong>
        <p style={{ margin: "0 0 10px", fontSize: "13px", color: "#cbd5e1", lineHeight: 1.4 }}>
          {toast.message}
        </p>
        <button
          type="button"
          onClick={() => {
            navigate(toast.route);
            setToast(null);
          }}
          style={{
            padding: "5px 12px",
            borderRadius: "8px",
            background: "#ff5a36",
            color: "#ffffff",
            fontSize: "12px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          View Live
        </button>
      </div>

      <button
        type="button"
        onClick={() => setToast(null)}
        style={{
          background: "transparent",
          color: "#94a3b8",
          cursor: "pointer",
          padding: "2px",
        }}
        aria-label="Close notification"
      >
        <X size={16} />
      </button>
    </div>
  );
}

export default LiveOrderToast;