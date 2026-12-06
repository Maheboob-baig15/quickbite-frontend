import { useEffect, useRef, useState } from "react";
import { Sparkles, X, Send, Plus, Check, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import "./AiConciergeWidget.css";

const QUICK_PROMPTS = [
  "Spicy biryani under 300",
  "Veg snacks under 200",
  "Best coffee or dessert",
  "Popular dishes",
];

function AiConciergeWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [addingId, setAddingId] = useState(null);
  const [cartNotice, setCartNotice] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I'm QuickBite AI. Tell me what you're craving, your budget, or veg/non-veg preference and I'll pick the best dishes from our live menu.",
      recommendations: [],
      showChips: true,
    },
  ]);

  const { user } = useAuth();
  const { cartItems, fetchCart } = useCart();
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading, open]);

  const sendQuery = async (textOverride) => {
    const query = (textOverride ?? input).trim();
    if (!query || loading) return;

    setInput("");
    setCartNotice("");
    setMessages((prev) => [...prev, { role: "user", text: query }]);

    try {
      setLoading(true);
      const res = await api.post("/ai/recommend", { query });
      const data = res.data || {};
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply || "Here are some great picks for you:",
          recommendations: data.recommendations || [],
        },
      ]);
    } catch (err) {
      console.error("AI Concierge error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Sorry, I couldn't reach the menu assistant right now. Please try again in a moment.",
          recommendations: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (item) => {
    setCartNotice("");

    if (!user?.userId) {
      setOpen(false);
      navigate("/login");
      return;
    }

    try {
      setAddingId(item.id);
      await api.post("/cart", {
        userId: user.userId,
        foodId: item.id,
        quantity: 1,
      });
      await fetchCart();
    } catch (err) {
      console.error("AI Add to Cart failed:", err);
      const status = err.response?.status;
      if (status === 401 || status === 403) {
        setCartNotice("Your session expired. Please log in again to add items.");
      } else {
        setCartNotice(
          err.response?.data?.message || "Could not add item to cart. Please try again."
        );
      }
    } finally {
      setAddingId(null);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        className="ai-fab"
        onClick={() => setOpen(true)}
        aria-label="Open QuickBite AI Food Concierge"
      >
        <Sparkles size={18} />
        <span>Ask QuickBite AI</span>
      </button>
    );
  }

  return (
    <div className="ai-panel" role="dialog" aria-label="QuickBite AI Concierge">
      <div className="ai-header">
        <div className="ai-header-left">
          <div className="ai-header-icon">
            <Sparkles size={19} />
          </div>
          <div>
            <h3>QuickBite AI</h3>
            <p>Live Menu Craving Assistant</p>
          </div>
        </div>
        <button
          type="button"
          className="ai-close-btn"
          onClick={() => setOpen(false)}
          aria-label="Close assistant"
        >
          <X size={18} />
        </button>
      </div>

      {cartNotice && (
        <div
          style={{
            padding: "8px 14px",
            background: "#fef2f2",
            color: "#dc2626",
            fontSize: "12px",
            fontWeight: 600,
            borderBottom: "1px solid #fecaca",
          }}
        >
          {cartNotice}
        </div>
      )}

      <div className="ai-messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`ai-msg ${msg.role}`}>
            <div>{msg.text}</div>

            {msg.showChips && (
              <div className="ai-chips">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="ai-chip"
                    onClick={() => sendQuery(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {msg.recommendations && msg.recommendations.length > 0 && (
              <div className="ai-recs">
                {msg.recommendations.map((item) => {
                  const cartEntry = cartItems.find(
                    (c) => Number(c.foodId || c.id) === Number(item.id)
                  );
                  const isAdded = Boolean(cartEntry);
                  const isAdding = addingId === item.id;

                  return (
                    <div key={item.id} className="ai-rec-card">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="ai-rec-img"
                        />
                      ) : (
                        <div className="ai-rec-img">🍽️</div>
                      )}

                      <div className="ai-rec-body">
                        <div className="ai-rec-title-row">
                          <span
                            className={`ai-diet-dot ${item.veg ? "veg" : "nonveg"}`}
                            title={item.veg ? "Veg" : "Non-Veg"}
                          />
                          <h4 className="ai-rec-title">{item.name}</h4>
                        </div>

                        <div className="ai-rec-meta">
                          <span>{item.restaurantName}</span>
                          <span>•</span>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: "2px" }}>
                            <Star size={11} fill="#f59e0b" color="#f59e0b" />
                            {Number(item.restaurantRating || 4.5).toFixed(1)}
                          </span>
                        </div>

                        {item.reason && (
                          <span className="ai-rec-reason">{item.reason}</span>
                        )}

                        <div className="ai-rec-footer">
                          <span className="ai-rec-price">Rs. {item.price}</span>
                          <div className="ai-rec-actions">
                            <button
                              type="button"
                              className="ai-view-btn"
                              onClick={() => {
                                setOpen(false);
                                navigate(`/restaurants/${item.restaurantId}`);
                              }}
                            >
                              Menu
                            </button>
                            <button
                              type="button"
                              className={`ai-add-btn ${isAdded ? "added" : ""}`}
                              onClick={() => handleAdd(item)}
                              disabled={isAdding}
                            >
                              {isAdded ? <Check size={13} /> : <Plus size={13} />}
                              {isAdding
                                ? "Adding..."
                                : isAdded
                                ? `Added (${cartEntry.quantity})`
                                : "Add"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="ai-msg assistant">
            Searching live menus for your craving...
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form
        className="ai-input-bar"
        onSubmit={(e) => {
          e.preventDefault();
          sendQuery();
        }}
      >
        <input
          type="text"
          placeholder="e.g. Spicy veg under 250..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          type="submit"
          className="ai-send-btn"
          disabled={loading || !input.trim()}
          aria-label="Send message"
        >
          <Send size={17} />
        </button>
      </form>
    </div>
  );
}

export default AiConciergeWidget;