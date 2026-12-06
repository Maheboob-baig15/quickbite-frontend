import { useEffect, useState } from "react";
import {
  IndianRupee,
  ShoppingBag,
  TrendingUp,
  CheckCircle2,
  RefreshCw,
  Award,
  Flame,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import api from "../../services/api";

const PIE_COLORS = ["#ff5a36", "#22c55e", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6"];

function AnalyticsDashboard({ isPartner = false }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setError("");
      const res = await api.get("/analytics/summary");
      setData(res.data);
    } catch (err) {
      console.error("Failed to load analytics:", err);
      setError(err.response?.data?.message || "Failed to load analytics data.");
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics(false);
    const handleLiveUpdate = () => fetchAnalytics(true);
    window.addEventListener("quickbite:order-update", handleLiveUpdate);
    return () => window.removeEventListener("quickbite:order-update", handleLiveUpdate);
  }, []);

  if (loading) {
    return (
      <div className="admin-card" style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
        Loading live revenue analytics...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="admin-card" style={{ color: "#dc2626" }}>
        {error || "No analytics available yet."}
      </div>
    );
  }

  const kpis = [
    {
      label: isPartner ? "My Total Revenue" : "Platform Revenue",
      value: `Rs. ${Math.round(data.totalRevenue || 0).toLocaleString("en-IN")}`,
      sub: `Today: Rs. ${Math.round(data.todayRevenue || 0).toLocaleString("en-IN")}`,
      icon: <IndianRupee size={20} />,
      bg: "#fff1ec",
      color: "#ff5a36",
    },
    {
      label: "Total Orders",
      value: data.totalOrders || 0,
      sub: `Today: ${data.todayOrders || 0} • Active: ${data.activeOrders || 0}`,
      icon: <ShoppingBag size={20} />,
      bg: "#eff6ff",
      color: "#2563eb",
    },
    {
      label: "Avg. Order Value",
      value: `Rs. ${Math.round(data.averageOrderValue || 0).toLocaleString("en-IN")}`,
      sub: "Excluding cancelled orders",
      icon: <TrendingUp size={20} />,
      bg: "#f5f3ff",
      color: "#7c3aed",
    },
    {
      label: "Completed Deliveries",
      value: data.deliveredOrders || 0,
      sub: `Cancelled: ${data.cancelledOrders || 0}`,
      icon: <CheckCircle2 size={20} />,
      bg: "#ecfdf3",
      color: "#15803d",
    },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
      {/* HEADER BAR */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h2 style={{ margin: 0, color: "#202b3b", fontSize: "22px" }}>
            {isPartner ? "Restaurant Performance Overview" : "Platform Revenue & Insights"}
          </h2>
          <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: "13px" }}>
            Live metrics auto-update whenever orders are placed or delivered.
          </p>
        </div>
        <button
          type="button"
          className="status-btn secondary"
          onClick={() => fetchAnalytics(false)}
          style={{ display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }}
        >
          <RefreshCw size={15} />
          Refresh Stats
        </button>
      </div>

      {/* KPI CARDS */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 155px), 1fr))",
          gap: "16px",
        }}
      >
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="admin-card"
            style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "10px" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "13px", fontWeight: 700, color: "#64748b" }}>
                {kpi.label}
              </span>
              <div
                style={{
                  width: "38px",
                  height: "38px",
                  borderRadius: "10px",
                  background: kpi.bg,
                  color: kpi.color,
                  display: "grid",
                  placeItems: "center",
                }}
              >
                {kpi.icon}
              </div>
            </div>
            <strong style={{ fontSize: "26px", color: "#202b3b" }}>{kpi.value}</strong>
            <span style={{ fontSize: "12px", color: "#64748b" }}>{kpi.sub}</span>
          </div>
        ))}
      </div>

      {/* CHARTS ROW */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
          gap: "20px",
        }}
      >
        {/* 7-DAY REVENUE BAR CHART */}
        <div className="admin-card">
          <h2 style={{ marginBottom: "16px" }}>Last 7 Days Revenue (Rs.)</h2>
          <div style={{ width: "100%", height: "280px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.dailyRevenue || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#edf0f3" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#64748b" }} />
                <YAxis tick={{ fontSize: 12, fill: "#64748b" }} />
                <Tooltip
                  formatter={(value, name) =>
                    name === "revenue" ? [`Rs. ${value}`, "Revenue"] : [value, "Orders"]
                  }
                />
                <Bar dataKey="revenue" fill="#ff5a36" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ORDER STATUS PIE CHART */}
        <div className="admin-card">
          <h2 style={{ marginBottom: "16px" }}>Order Status Breakdown</h2>
          {(data.statusBreakdown || []).length === 0 ? (
            <p style={{ color: "#64748b" }}>No orders yet to visualize.</p>
          ) : (
            <div style={{ width: "100%", height: "280px" }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.statusBreakdown}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={4}
                  >
                    {data.statusBreakdown.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* LEADERBOARDS ROW */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
          gap: "20px",
        }}
      >
        {/* TOP SELLING DISHES */}
        <div className="admin-card">
          <h2 style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
            <Flame size={19} color="#ff5a36" />
            Top-Selling Dishes
          </h2>
          {(data.topDishes || []).length === 0 ? (
            <p style={{ color: "#64748b" }}>No dish sales recorded yet.</p>
          ) : (
            <div className="admin-list">
              {data.topDishes.map((dish, idx) => (
                <div className="admin-list-item" key={dish.name}>
                  <div className="admin-item-left">
                    <div
                      className="admin-thumb"
                      style={{ fontSize: "15px", fontWeight: 800, color: "#ff5a36" }}
                    >
                      #{idx + 1}
                    </div>
                    <div>
                      <h3>{dish.name}</h3>
                      <p>{dish.quantity} plates sold</p>
                    </div>
                  </div>
                  <strong style={{ color: "#15803d", fontSize: "15px" }}>
                    Rs. {Math.round(dish.revenue).toLocaleString("en-IN")}
                  </strong>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* TOP PERFORMING RESTAURANTS */}
        <div className="admin-card">
          <h2 style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
            <Award size={19} color="#f59e0b" />
            {isPartner ? "My Restaurant Revenue" : "Top Restaurants"}
          </h2>
          {(data.topRestaurants || []).length === 0 ? (
            <p style={{ color: "#64748b" }}>No restaurant sales recorded yet.</p>
          ) : (
            <div className="admin-list">
              {data.topRestaurants.map((rest, idx) => (
                <div className="admin-list-item" key={rest.name}>
                  <div className="admin-item-left">
                    <div
                      className="admin-thumb"
                      style={{ fontSize: "15px", fontWeight: 800, color: "#d97706", background: "#fff7ed" }}
                    >
                      #{idx + 1}
                    </div>
                    <div>
                      <h3>{rest.name}</h3>
                      <p>{rest.orders} orders completed</p>
                    </div>
                  </div>
                  <strong style={{ color: "#202b3b", fontSize: "15px" }}>
                    Rs. {Math.round(rest.revenue).toLocaleString("en-IN")}
                  </strong>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AnalyticsDashboard;