import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Maximize2, Minimize2 } from "lucide-react";
import api from "../../services/api";

// Default fallback center until the rider starts live GPS
const DEFAULT_CENTER = [12.9716, 77.5946];

function DeliveryMap({ orderId }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const riderMarkerRef = useRef(null);
  const trailLineRef = useRef(null);
  const trailPointsRef = useRef([]);

  const [isMaximized, setIsMaximized] = useState(false);
  const [liveCoords, setLiveCoords] = useState(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: DEFAULT_CENTER,
      zoom: 15,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    const riderIcon = L.divIcon({
      html: `<div style="font-size:26px;line-height:1;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3));">🛵</div>`,
      className: "",
      iconSize: [30, 30],
      iconAnchor: [15, 15],
    });

    riderMarkerRef.current = L.marker(DEFAULT_CENTER, { icon: riderIcon })
      .addTo(map)
      .bindPopup(`Rider delivering Order #QB-${orderId}`);

    trailLineRef.current = L.polyline([], {
      color: "#ff5a36",
      weight: 4,
      dashArray: "8, 8",
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      riderMarkerRef.current = null;
      trailLineRef.current = null;
      trailPointsRef.current = [];
    };
  }, [orderId]);

  // Poll Spring Boot every 3 seconds for the rider's real GPS location
  useEffect(() => {
    const fetchRiderLocation = async () => {
      try {
        const res = await api.get(`/orders/${orderId}/location`);
        const { riderLat, riderLng } = res.data || {};
        if (riderLat != null && riderLng != null) {
          const nextPoint = [riderLat, riderLng];
          setLiveCoords(nextPoint);

          if (riderMarkerRef.current) {
            riderMarkerRef.current.setLatLng(nextPoint);
          }

          // Append to live trail if position changed
          const points = trailPointsRef.current;
          const last = points[points.length - 1];
          if (!last || last[0] !== riderLat || last[1] !== riderLng) {
            points.push(nextPoint);
            if (trailLineRef.current) {
              trailLineRef.current.setLatLngs(points);
            }
          }

          if (mapInstanceRef.current) {
            mapInstanceRef.current.panTo(nextPoint, { animate: true });
          }
        }
      } catch (err) {
        console.error("Failed to fetch live rider location:", err);
      }
    };

    fetchRiderLocation();
    const interval = setInterval(fetchRiderLocation, 3000);
    return () => clearInterval(interval);
  }, [orderId]);

  // Recalculate Leaflet tiles when Maximize / Minimize is clicked
  useEffect(() => {
    document.body.style.overflow = isMaximized ? "hidden" : "";

    const timer = setTimeout(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
        if (liveCoords) {
          mapInstanceRef.current.setView(liveCoords, 16);
        }
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      document.body.style.overflow = "";
    };
  }, [isMaximized]);

  return (
    <div
      style={
        isMaximized
          ? {
              position: "fixed",
              inset: 0,
              background: "rgba(15, 23, 42, 0.7)",
              zIndex: 2000,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "20px",
            }
          : { marginTop: "18px" }
      }
    >
      <div
        style={
          isMaximized
            ? {
                width: "100%",
                maxWidth: "1050px",
                height: "85vh",
                display: "flex",
                flexDirection: "column",
                background: "#ffffff",
                borderRadius: "16px",
                overflow: "hidden",
                boxShadow: "0 25px 60px rgba(0, 0, 0, 0.35)",
              }
            : { width: "100%" }
        }
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            padding: "10px 14px",
            background: liveCoords ? "#ecfdf3" : "#fff7ed",
            border: `1px solid ${liveCoords ? "#bbf7d0" : "#fed7aa"}`,
            borderRadius: isMaximized ? "0" : "12px 12px 0 0",
            fontSize: "13px",
            fontWeight: 700,
            color: liveCoords ? "#15803d" : "#c2410c",
          }}
        >
          <span>
            {liveCoords
              ? "🟢 LIVE GPS — Rider is on the way"
              : "🛵 Delivery partner assigned — waiting for live GPS..."}
          </span>

          <button
            type="button"
            onClick={() => setIsMaximized((prev) => !prev)}
            title={isMaximized ? "Minimize map" : "Maximize map"}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              padding: "5px 10px",
              borderRadius: "8px",
              background: "#ffffff",
              color: liveCoords ? "#15803d" : "#c2410c",
              border: `1px solid ${liveCoords ? "#86efac" : "#fdba74"}`,
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {isMaximized ? (
              <>
                <Minimize2 size={14} />
                Minimize
              </>
            ) : (
              <>
                <Maximize2 size={14} />
                Maximize
              </>
            )}
          </button>
        </div>

          <div
          ref={mapContainerRef}
          style={{
            height: isMaximized ? "100%" : "190px",
            flex: isMaximized ? 1 : "none",
            width: "100%",
            borderRadius: isMaximized ? "0" : "0 0 12px 12px",
            borderTop: "none",
            borderRight: isMaximized ? "none" : "1px solid #edf0f3",
            borderBottom: isMaximized ? "none" : "1px solid #edf0f3",
            borderLeft: isMaximized ? "none" : "1px solid #edf0f3",
            zIndex: 1,
          }}
        />
      </div>
    </div>
  );
}

export default DeliveryMap;