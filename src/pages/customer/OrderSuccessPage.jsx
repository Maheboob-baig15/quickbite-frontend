import { useState } from "react";
import {
  CheckCircle2,
  ShoppingBag,
  Clock,
  MapPin,
  ArrowRight,
  ReceiptText,
  Download,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { downloadOrderInvoice } from "../../services/invoice";
import "./OrderSuccessPage.css";

function OrderSuccessPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const { order, payment, address } = location.state || {};
  const orderId = order?.orderId ? `QB-${order.orderId}` : "Recent Order";

  const [downloading, setDownloading] = useState(false);

const handleDownload = async () => {
  if (!order?.orderId) return;
  try {
    setDownloading(true);
    await downloadOrderInvoice(order.orderId);
  } catch (err) {
    console.error("Failed to download invoice:", err);
    alert("Could not download invoice right now. You can also download it from My Orders.");
  } finally {
    setDownloading(false);
  }
};

  return (
    <div className="order-success-page">
      <div className="order-success-container">
        <section className="success-card">
          <div className="success-icon">
            <CheckCircle2 size={70} />
          </div>

          <p className="success-badge">ORDER CONFIRMED</p>
          <h1>Your order is on its way!</h1>
          <p className="success-description">
            Thank you for choosing QuickBite. We have received your order
            {payment?.paymentMethod ? ` via ${payment.paymentMethod}` : ""} and
            the restaurant will start preparing your food shortly.
          </p>

          <div className="order-id-box">
            <span>Order ID</span>
            <strong>#{orderId}</strong>
          </div>

          <div className="success-info-grid">
            <div className="success-info-card">
              <div className="success-info-icon">
                <Clock size={22} />
              </div>
              <div>
                <span>Estimated delivery</span>
                <strong>25-35 minutes</strong>
              </div>
            </div>

            <div className="success-info-card">
              <div className="success-info-icon">
                <MapPin size={22} />
              </div>
              <div>
                <span>
                  {order?.totalAmount ? `Paid: Rs. ${order.totalAmount}` : "Delivery status"}
                </span>
                <strong>
                  {address
                    ? `${address.addressLine}, ${address.city}`
                    : "Order confirmed"}
                </strong>
              </div>
            </div>
          </div>

          <div className="order-progress">
            <div className="progress-item active">
              <div className="progress-circle">
                <CheckCircle2 size={18} />
              </div>
              <span>Confirmed</span>
            </div>
            <div className="progress-line active" />
            <div className="progress-item">
              <div className="progress-circle">2</div>
              <span>Preparing</span>
            </div>
            <div className="progress-line" />
            <div className="progress-item">
              <div className="progress-circle">3</div>
              <span>On the way</span>
            </div>
            <div className="progress-line" />
            <div className="progress-item">
              <div className="progress-circle">4</div>
              <span>Delivered</span>
            </div>
          </div>

          <div className="success-actions" style={{ flexWrap: "wrap" }}>
            <Link to="/orders" className="view-orders-btn">
              <ReceiptText size={18} />
              View my orders
              <ArrowRight size={18} />
            </Link>

            {order?.orderId && (
              <button
                type="button"
                className="continue-shopping-btn"
                onClick={handleDownload}
                disabled={downloading}
                style={{ cursor: "pointer" }}
              >
                <Download size={18} />
                {downloading ? "Downloading..." : "Download Invoice (PDF)"}
              </button>
            )}

            <button
              type="button"
              className="continue-shopping-btn"
              onClick={() => navigate("/")}
            >
              <ShoppingBag size={18} />
              Continue ordering
            </button>
          </div>

          <p className="success-footer-text">
            You can track your order anytime from My Orders.
          </p>
        </section>
      </div>
    </div>
  );
}

export default OrderSuccessPage;