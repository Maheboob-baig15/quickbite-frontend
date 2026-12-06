import { useEffect, useState } from "react";
import {
  MapPin,
  CreditCard,
  Wallet,
  Banknote,
  ShoppingBag,
  ArrowLeft,
  Building2,
  Smartphone,
  Check,
  ShieldCheck,
  X,
  Tag,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import api from "../../services/api";
import "./CheckoutPage.css";

function CheckoutPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cartItems, totalAmount, fetchCart } = useCart();

  /* =========================
     ADDRESS STATE
  ========================= */
  const [addresses, setAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [showAddAddressForm, setShowAddAddressForm] = useState(false);
  const [addressError, setAddressError] = useState("");

  const [newAddress, setNewAddress] = useState({
    type: "HOME",
    name: user?.name || "",
    mobile: user?.phone || "",
    addressLine: "",
    city: "",
    state: "",
    pincode: "",
    landmark: "",
  });

  /* =========================
     PAYMENT STATE
  ========================= */
  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  const [upiApp, setUpiApp] = useState("");
  const [upiId, setUpiId] = useState("");
  const [selectedBank, setSelectedBank] = useState("");
  const [selectedWallet, setSelectedWallet] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [cardHolderName, setCardHolderName] = useState("");

  const [paymentError, setPaymentError] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);

  /* =========================
     PROMO COUPON STATE
  ========================= */
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  useEffect(() => {
    const loadCoupons = async () => {
      try {
        const res = await api.get("/coupons/active");
        setAvailableCoupons(res.data || []);
      } catch (err) {
        console.error("Failed to fetch active coupons:", err);
      }
    };
    loadCoupons();
  }, []);

  /* =========================
     LOAD SAVED ADDRESSES
  ========================= */
  const loadAddresses = async () => {
    if (!user?.userId) return;
    try {
      setLoadingAddresses(true);
      const response = await api.get(`/addresses/user/${user.userId}`);
      const list = response.data || [];
      setAddresses(list);

      if (list.length > 0) {
        const defaultAddr = list.find((a) => a.isDefault || a.default) || list[0];
        setSelectedAddressId((prev) => prev || defaultAddr.id);
      }
    } catch (err) {
      console.error("Failed to fetch addresses:", err);
    } finally {
      setLoadingAddresses(false);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, [user?.userId]);

/* =========================
     PRICE CALCULATION
  ========================= */
  const subtotal = totalAmount;
  const deliveryFee = 0;
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const total = Math.max(0, Math.round((subtotal + deliveryFee - discountAmount) * 100) / 100);
  
  const selectedAddress = addresses.find((a) => a.id === selectedAddressId);

  const handleApplyCoupon = async (codeOverride) => {
    const codeToApply = (codeOverride || couponInput).trim().toUpperCase();
    if (!codeToApply) {
      setCouponError("Please enter a promo code.");
      return;
    }

    try {
      setApplyingCoupon(true);
      setCouponError("");
      const res = await api.post("/coupons/validate", {
        code: codeToApply,
        orderAmount: subtotal,
      });
      setAppliedCoupon(res.data);
      setCouponInput(codeToApply);
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(err.response?.data?.message || "Invalid promo code.");
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError("");
  };

  /* =========================
     INPUT FORMATTERS
  ========================= */
  const changePaymentMethod = (method) => {
    setPaymentMethod(method);
    setPaymentError("");
  };

  const handleCardNumberChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 16);
    setCardNumber(value.replace(/(\d{4})(?=\d)/g, "$1 "));
  };

  const handleExpiryChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 4);
    setExpiryDate(value.length > 2 ? `${value.slice(0, 2)}/${value.slice(2)}` : value);
  };

  const handleCvvChange = (e) => {
    setCvv(e.target.value.replace(/\D/g, "").slice(0, 3));
  };

  const isValidExpiryDate = () => {
    if (expiryDate.length !== 5) return false;
    const [month] = expiryDate.split("/");
    const monthNumber = Number(month);
    return monthNumber >= 1 && monthNumber <= 12;
  };

  /* =========================
     ADD ADDRESS TO BACKEND
  ========================= */
  const handleAddAddress = async () => {
    setAddressError("");
    if (
      !newAddress.name.trim() ||
      !newAddress.addressLine.trim() ||
      !newAddress.city.trim() ||
      !newAddress.state.trim() ||
      newAddress.pincode.length !== 6 ||
      newAddress.mobile.length !== 10
    ) {
      setAddressError("Please fill all required fields (10-digit mobile & 6-digit PIN).");
      return;
    }

    try {
      const response = await api.post("/addresses", {
        userId: user.userId,
        type: newAddress.type,
        name: newAddress.name.trim(),
        mobile: newAddress.mobile,
        addressLine: newAddress.addressLine.trim(),
        city: newAddress.city.trim(),
        state: newAddress.state.trim(),
        pincode: newAddress.pincode,
        landmark: newAddress.landmark.trim(),
        default: addresses.length === 0,
        isDefault: addresses.length === 0,
      });

      const saved = response.data;
      setAddresses((prev) => [...prev, saved]);
      setSelectedAddressId(saved.id);
      setNewAddress({
        type: "HOME",
        name: user?.name || "",
        mobile: user?.phone || "",
        addressLine: "",
        city: "",
        state: "",
        pincode: "",
        landmark: "",
      });
      setShowAddAddressForm(false);
      setShowAddressModal(false);
    } catch (err) {
      setAddressError(err.response?.data?.message || "Failed to save address.");
    }
  };

  /* =========================
     PLACE ORDER & PAYMENT
  ========================= */
  const getReadablePaymentMethod = () => {
    if (paymentMethod === "cash") return "Cash on Delivery";
    if (paymentMethod === "upi") return upiApp ? `UPI (${upiApp.toUpperCase()})` : `UPI (${upiId})`;
    if (paymentMethod === "card") return "Credit / Debit Card";
    if (paymentMethod === "netbanking") return `Net Banking (${selectedBank})`;
    if (paymentMethod === "wallet") return `Wallet (${selectedWallet.toUpperCase()})`;
    return "Online";
  };

  const handlePlaceOrder = async () => {
    setPaymentError("");

    if (!selectedAddressId) {
      setPaymentError("Please add and select a delivery address before placing your order.");
      return;
    }

    if (paymentMethod === "card") {
      const cardDigits = cardNumber.replace(/\s/g, "");
      if (cardDigits.length !== 16) {
        setPaymentError("Please enter a valid 16-digit card number.");
        return;
      }
      if (!isValidExpiryDate()) {
        setPaymentError("Please enter a valid expiry date in MM/YY format.");
        return;
      }
      if (cvv.length !== 3) {
        setPaymentError("Please enter a valid 3-digit CVV.");
        return;
      }
      if (!cardHolderName.trim()) {
        setPaymentError("Please enter the cardholder name.");
        return;
      }
    }

    if (paymentMethod === "upi" && !upiApp && !upiId.trim()) {
      setPaymentError("Please select a UPI app or enter your UPI ID.");
      return;
    }

    if (paymentMethod === "netbanking" && !selectedBank) {
      setPaymentError("Please select your bank.");
      return;
    }

    if (paymentMethod === "wallet" && !selectedWallet) {
      setPaymentError("Please select a wallet.");
      return;
    }

    
    try {
      setPlacingOrder(true);

      // Step 1: Create the Order in MySQL (with optional couponCode, also clears DB cart)
      const orderUrl = appliedCoupon
        ? `/orders/${user.userId}/${selectedAddressId}?couponCode=${encodeURIComponent(appliedCoupon.code)}`
        : `/orders/${user.userId}/${selectedAddressId}`;
      const orderResponse = await api.post(orderUrl);
      const createdOrder = orderResponse.data;

      // Branch A: Razorpay Online Payment Flow
      if (paymentMethod === "razorpay") {
        if (!window.Razorpay) {
          throw new Error("Razorpay SDK failed to load. Please refresh and try again.");
        }

        // Step 2A: Ask Spring Boot to create a Razorpay order (amount in paise)
        const rzpOrderRes = await api.post(
          `/payments/razorpay/create-order/${createdOrder.orderId}`
        );
        const { razorpayOrderId, amount, currency, keyId } = rzpOrderRes.data;

        const options = {
          key: keyId,
          amount,
          currency,
          name: "QuickBite",
          description: `Order #QB-${createdOrder.orderId}`,
          order_id: razorpayOrderId,
          prefill: {
            name: selectedAddress?.name || user?.name || "",
            email: user?.email || "",
            contact: selectedAddress?.mobile || user?.phone || "",
          },
          theme: { color: "#ff5a36" },
          handler: async function (response) {
            try {
              // Step 3A: Verify HMAC-SHA256 signature on Spring Boot
              const verifyRes = await api.post("/payments/razorpay/verify", {
                orderId: createdOrder.orderId,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });

              await fetchCart();
              navigate("/order-success", {
                replace: true,
                state: {
                  order: { ...createdOrder, status: "CONFIRMED" },
                  payment: verifyRes.data,
                  address: selectedAddress,
                },
              });
            } catch (verifyErr) {
              console.error("Razorpay verification failed:", verifyErr);
              setPaymentError(
                verifyErr.response?.data?.message ||
                  "Payment verification failed. Please check My Orders."
              );
              setPlacingOrder(false);
            }
          },
          modal: {
            ondismiss: async function () {
              await fetchCart();
              setPlacingOrder(false);
              navigate("/orders");
            },
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on("payment.failed", function (resp) {
          console.error("Razorpay payment failed:", resp.error);
          setPaymentError(
            resp.error?.description || "Payment failed. Please try again."
          );
          setPlacingOrder(false);
        });

        rzp.open();
        return;
      }

      // Branch B: Cash on Delivery / Direct Payment Flow
      const paymentResponse = await api.post("/payments", {
        orderId: createdOrder.orderId,
        paymentMethod: getReadablePaymentMethod(),
      });
      const createdPayment = paymentResponse.data;

      await fetchCart();

      navigate("/order-success", {
        replace: true,
        state: {
          order: { ...createdOrder, status: "CONFIRMED" },
          payment: createdPayment,
          address: selectedAddress,
        },
      });
    } catch (err) {
      console.error("Order placement failed:", err);
      setPaymentError(
        err.response?.data?.message ||
          err.message ||
          "Unable to place order. Please try again."
      );
      setPlacingOrder(false);
    }



  };

  /* =========================
     EMPTY CART CHECK (AFTER ALL HOOKS)
  ========================= */
  if (cartItems.length === 0) {
    return (
      <div className="checkout-page">
        <div className="checkout-container">
          <div className="empty-cart">
            <h2>Your cart is empty</h2>
            <p>Please add some food before proceeding to checkout.</p>
            <Link to="/" className="continue-ordering-btn">
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-container">
        <Link to="/cart" className="checkout-back">
          <ArrowLeft size={18} />
          Back to cart
        </Link>

        <div className="checkout-heading">
          <p className="checkout-badge">CHECKOUT</p>
          <h1>Almost there!</h1>
          <p>Review your order and complete your purchase.</p>
        </div>

        <div className="checkout-layout">
          <div className="checkout-left">
            {/* DELIVERY ADDRESS */}
            <section className="checkout-section">
              <div className="section-title">
                <div className="section-icon">
                  <MapPin size={20} />
                </div>
                <div>
                  <h2>Delivery address</h2>
                  <p>Where should we deliver your food?</p>
                </div>
              </div>

              {loadingAddresses ? (
                <p>Loading saved addresses...</p>
              ) : selectedAddress ? (
                <div className="address-card">
                  <div>
                    <span className="address-label">
                      {selectedAddress.type || "HOME"}
                    </span>
                    <h3>{selectedAddress.name || user?.name}</h3>
                    <p>{selectedAddress.addressLine}</p>
                    <p>
                      {selectedAddress.city}, {selectedAddress.state} -{" "}
                      {selectedAddress.pincode}
                    </p>
                    <p>Mobile: {selectedAddress.mobile || user?.phone}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddressModal(true)}
                  >
                    Change
                  </button>
                </div>
              ) : (
                <div className="address-card">
                  <div>
                    <h3>No delivery address found</h3>
                    <p>Please add an address to continue.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddAddressForm(true);
                      setShowAddressModal(true);
                    }}
                  >
                    Add Address
                  </button>
                </div>
              )}
            </section>

            {/* PAYMENT METHOD */}
            <section className="checkout-section">
              <div className="section-title">
                <div className="section-icon">
                  <Wallet size={20} />
                </div>
                <div>
                  <h2>Payment method</h2>
                  <p>Choose how you want to pay.</p>
                </div>
              </div>

              <div className="payment-options">
                
                <button
                  type="button"
                  className={
                    paymentMethod === "razorpay"
                      ? "payment-option active"
                      : "payment-option"
                  }
                  onClick={() => changePaymentMethod("razorpay")}
                >
                  <div className="payment-icon upi-icon" style={{ background: "#072654", color: "#fff" }}>
                    RZP
                  </div>
                  <div className="payment-content">
                    <strong>Pay Online (Razorpay)</strong>
                    <span>UPI, Cards, NetBanking & Wallets (Test Mode)</span>
                  </div>
                  {paymentMethod === "razorpay" && (
                    <div className="payment-check">
                      <Check size={14} />
                    </div>
                  )}
                </button>
                
                
                
                <button
                  type="button"
                  className={
                    paymentMethod === "cash"
                      ? "payment-option active"
                      : "payment-option"
                  }
                  onClick={() => changePaymentMethod("cash")}
                >
                  <div className="payment-icon cash-icon">
                    <Banknote size={23} />
                  </div>
                  <div className="payment-content">
                    <strong>Cash on Delivery</strong>
                    <span>Pay when your order arrives</span>
                  </div>


                 {paymentMethod === "razorpay" && (
                <div className="cash-info-box" style={{ background: "#eff6ff", borderColor: "#bfdbfe" }}>
                  <ShieldCheck size={20} color="#1d4ed8" />
                  <div>
                    <strong style={{ color: "#1e3a8a" }}>Razorpay Secure Checkout</strong>
                    <p style={{ color: "#1e40af" }}>
                      Click "Place order" to open the Razorpay popup (Test Mode: use UPI{" "}
                      <code>success@razorpay</code> or any Test Card).
                    </p>
                  </div>
                </div>
              )}



                  {paymentMethod === "cash" && (
                    <div className="payment-check">
                      <Check size={14} />
                    </div>
                  )}
                </button>

                <button
                  type="button"
                  className={
                    paymentMethod === "upi"
                      ? "payment-option active"
                      : "payment-option"
                  }
                  onClick={() => changePaymentMethod("upi")}
                >
                  <div className="payment-icon upi-icon">UPI</div>
                  <div className="payment-content">
                    <strong>UPI</strong>
                    <span>Google Pay, PhonePe & more</span>
                  </div>
                  {paymentMethod === "upi" && (
                    <div className="payment-check">
                      <Check size={14} />
                    </div>
                  )}
                </button>

                <button
                  type="button"
                  className={
                    paymentMethod === "card"
                      ? "payment-option active"
                      : "payment-option"
                  }
                  onClick={() => changePaymentMethod("card")}
                >
                  <div className="payment-icon card-icon">
                    <CreditCard size={23} />
                  </div>
                  <div className="payment-content">
                    <strong>Credit / Debit Card</strong>
                    <span>Visa, Mastercard & more</span>
                  </div>
                  {paymentMethod === "card" && (
                    <div className="payment-check">
                      <Check size={14} />
                    </div>
                  )}
                </button>

                <button
                  type="button"
                  className={
                    paymentMethod === "netbanking"
                      ? "payment-option active"
                      : "payment-option"
                  }
                  onClick={() => changePaymentMethod("netbanking")}
                >
                  <div className="payment-icon banking-icon">
                    <Building2 size={23} />
                  </div>
                  <div className="payment-content">
                    <strong>Net Banking</strong>
                    <span>Pay directly from your bank</span>
                  </div>
                  {paymentMethod === "netbanking" && (
                    <div className="payment-check">
                      <Check size={14} />
                    </div>
                  )}
                </button>

                <button
                  type="button"
                  className={
                    paymentMethod === "wallet"
                      ? "payment-option active"
                      : "payment-option"
                  }
                  onClick={() => changePaymentMethod("wallet")}
                >
                  <div className="payment-icon wallet-icon">
                    <Wallet size={23} />
                  </div>
                  <div className="payment-content">
                    <strong>Wallets</strong>
                    <span>Paytm, MobiKwik & more</span>
                  </div>
                  {paymentMethod === "wallet" && (
                    <div className="payment-check">
                      <Check size={14} />
                    </div>
                  )}
                </button>
              </div>

              {paymentMethod === "upi" && (
                <div className="upi-payment-box">
                  <div className="upi-payment-heading">
                    <div className="upi-heading-icon">
                      <Smartphone size={20} />
                    </div>
                    <div>
                      <h3>UPI Payment</h3>
                      <p>Choose your preferred UPI option.</p>
                    </div>
                  </div>

                  <div className="upi-apps">
                    <button
                      type="button"
                      className={upiApp === "gpay" ? "upi-app active" : "upi-app"}
                      onClick={() => {
                        setUpiApp("gpay");
                        setUpiId("");
                        setPaymentError("");
                      }}
                    >
                      <div className="gpay-logo">G</div>
                      <span>Google Pay</span>
                    </button>

                    <button
                      type="button"
                      className={upiApp === "phonepe" ? "upi-app active" : "upi-app"}
                      onClick={() => {
                        setUpiApp("phonepe");
                        setUpiId("");
                        setPaymentError("");
                      }}
                    >
                      <div className="phonepe-logo">Pe</div>
                      <span>PhonePe</span>
                    </button>

                    <button
                      type="button"
                      className={upiApp === "paytm" ? "upi-app active" : "upi-app"}
                      onClick={() => {
                        setUpiApp("paytm");
                        setUpiId("");
                        setPaymentError("");
                      }}
                    >
                      <div className="paytm-logo">paytm</div>
                      <span>Paytm</span>
                    </button>
                  </div>

                  <div className="upi-or">
                    <span />
                    <strong>OR</strong>
                    <span />
                  </div>

                  <div className="upi-id-group">
                    <label htmlFor="upiId">Enter UPI ID</label>
                    <input
                      id="upiId"
                      type="text"
                      placeholder="example@upi"
                      value={upiId}
                      onChange={(e) => {
                        setUpiId(e.target.value);
                        setUpiApp("");
                        setPaymentError("");
                      }}
                    />
                  </div>
                </div>
              )}

              {paymentMethod === "card" && (
                <div className="card-payment-box">
                  <div className="payment-detail-heading">
                    <div className="detail-heading-icon">
                      <CreditCard size={19} />
                    </div>
                    <div>
                      <h3>Card payment</h3>
                      <p>Enter your card details to continue.</p>
                    </div>
                  </div>

                  <div className="card-field">
                    <label htmlFor="cardNumber">Card number</label>
                    <div className="input-with-icon">
                      <CreditCard size={18} />
                      <input
                        id="cardNumber"
                        type="text"
                        inputMode="numeric"
                        maxLength="19"
                        placeholder="1234 5678 9012 3456"
                        value={cardNumber}
                        onChange={(e) => {
                          handleCardNumberChange(e);
                          setPaymentError("");
                        }}
                      />
                    </div>
                  </div>

                  <div className="card-fields-row">
                    <div className="card-field">
                      <label htmlFor="expiry">Expiry date</label>
                      <input
                        id="expiry"
                        type="text"
                        inputMode="numeric"
                        placeholder="MM/YY"
                        maxLength="5"
                        value={expiryDate}
                        onChange={(e) => {
                          handleExpiryChange(e);
                          setPaymentError("");
                        }}
                      />
                    </div>

                    <div className="card-field">
                      <label htmlFor="cvv">CVV</label>
                      <input
                        id="cvv"
                        type="password"
                        inputMode="numeric"
                        placeholder="***"
                        maxLength="3"
                        value={cvv}
                        onChange={(e) => {
                          handleCvvChange(e);
                          setPaymentError("");
                        }}
                      />
                    </div>
                  </div>

                  <div className="card-field">
                    <label htmlFor="cardName">Card holder name</label>
                    <input
                      id="cardName"
                      type="text"
                      placeholder="Enter name as on card"
                      value={cardHolderName}
                      onChange={(e) => {
                        setCardHolderName(e.target.value);
                        setPaymentError("");
                      }}
                    />
                  </div>

                  <div className="card-security-note">
                    <ShieldCheck size={16} />
                    <span>Your card details are encrypted and securely processed.</span>
                  </div>
                </div>
              )}

              {paymentMethod === "netbanking" && (
                <div className="netbanking-box">
                  <div className="payment-detail-heading">
                    <div className="detail-heading-icon">
                      <Building2 size={19} />
                    </div>
                    <div>
                      <h3>Net banking</h3>
                      <p>Select your bank to continue.</p>
                    </div>
                  </div>

                  <div className="bank-select-group">
                    <label htmlFor="bank">Select your bank</label>
                    <select
                      id="bank"
                      value={selectedBank}
                      onChange={(e) => {
                        setSelectedBank(e.target.value);
                        setPaymentError("");
                      }}
                    >
                      <option value="">Choose your bank</option>
                      <option value="SBI">State Bank of India</option>
                      <option value="HDFC">HDFC Bank</option>
                      <option value="ICICI">ICICI Bank</option>
                      <option value="Axis">Axis Bank</option>
                      <option value="Kotak">Kotak Mahindra Bank</option>
                    </select>
                  </div>

                  <div className="popular-banks">
                    <p>Popular banks</p>
                    <div className="bank-buttons">
                      {["SBI", "HDFC", "ICICI", "Axis"].map((bank) => (
                        <button
                          type="button"
                          key={bank}
                          className={
                            selectedBank === bank
                              ? "bank-button active"
                              : "bank-button"
                          }
                          onClick={() => {
                            setSelectedBank(bank);
                            setPaymentError("");
                          }}
                        >
                          {bank}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === "wallet" && (
                <div className="wallet-payment-box">
                  <div className="payment-detail-heading">
                    <div className="detail-heading-icon">
                      <Wallet size={19} />
                    </div>
                    <div>
                      <h3>Wallet payment</h3>
                      <p>Choose your preferred wallet.</p>
                    </div>
                  </div>

                  <div className="wallet-options">
                    {[
                      { id: "paytm", name: "Paytm", desc: "Pay using Paytm wallet", logo: "paytm", cls: "paytm-wallet" },
                      { id: "mobikwik", name: "MobiKwik", desc: "Pay using MobiKwik", logo: "M", cls: "mobikwik-wallet" },
                      { id: "amazon", name: "Amazon Pay", desc: "Pay using Amazon Pay", logo: "a", cls: "amazon-wallet" },
                    ].map((w) => (
                      <button
                        type="button"
                        key={w.id}
                        className={
                          selectedWallet === w.id
                            ? "wallet-option active"
                            : "wallet-option"
                        }
                        onClick={() => {
                          setSelectedWallet(w.id);
                          setPaymentError("");
                        }}
                      >
                        <div className={`wallet-logo ${w.cls}`}>{w.logo}</div>
                        <div>
                          <strong>{w.name}</strong>
                          <span>{w.desc}</span>
                        </div>
                        {selectedWallet === w.id && (
                          <div className="wallet-check">
                            <Check size={13} />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {paymentMethod === "cash" && (
                <div className="cash-info-box">
                  <Banknote size={20} />
                  <div>
                    <strong>Cash on Delivery selected</strong>
                    <p>Pay Rs. {total} when your order arrives.</p>
                  </div>
                </div>
              )}

              {paymentError && <p className="payment-error">{paymentError}</p>}
            </section>
          </div>

          {/* ORDER SUMMARY */}
          <aside className="order-summary">
            <div className="summary-header">
              <ShoppingBag size={21} />
              <h2>Order summary</h2>
            </div>

            <div className="order-items">
              {cartItems.map((item) => (
                <div className="order-item" key={item.id}>
                  <div className="order-item-info">
                    <h4>{item.name}</h4>
                    <p>Qty: {item.quantity}</p>
                  </div>
                  <strong>Rs. {item.price * item.quantity}</strong>
                </div>
              ))}
            </div>

            <div className="summary-divider" />


           {/* PROMO CODE BOX */}
            <div
              style={{
                background: "#fff8f6",
                border: "1px dashed #ffb4a2",
                borderRadius: "14px",
                padding: "14px",
                marginBottom: "16px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "#202b3b",
                  marginBottom: "10px",
                }}
              >
                <Tag size={15} color="#ff5a36" />
                <span>Apply Promo Code</span>
              </div>

              {appliedCoupon ? (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    background: "#ecfdf3",
                    border: "1px solid #bbf7d0",
                    borderRadius: "10px",
                    padding: "10px 12px",
                  }}
                >
                  <div>
                    <strong style={{ color: "#15803d", fontSize: "14px" }}>
                      {appliedCoupon.code} applied!
                    </strong>
                    <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#166534" }}>
                      You saved Rs. {appliedCoupon.discountAmount}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    style={{
                      background: "transparent",
                      color: "#dc2626",
                      fontWeight: 700,
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <input
                      type="text"
                      placeholder="Enter code (e.g. WELCOME50)"
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value.toUpperCase());
                        setCouponError("");
                      }}
                      style={{
                        flex: 1,
                        padding: "9px 12px",
                        borderRadius: "10px",
                        border: "1px solid #dce1e7",
                        fontSize: "13px",
                        textTransform: "uppercase",
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => handleApplyCoupon()}
                      disabled={applyingCoupon}
                      style={{
                        padding: "0 14px",
                        borderRadius: "10px",
                        background: "#ff5a36",
                        color: "#ffffff",
                        fontWeight: 700,
                        fontSize: "13px",
                        cursor: "pointer",
                      }}
                    >
                      {applyingCoupon ? "..." : "Apply"}
                    </button>
                  </div>

                  {couponError && (
                    <p style={{ margin: "8px 0 0", fontSize: "12px", color: "#dc2626", fontWeight: 600 }}>
                      {couponError}
                    </p>
                  )}

                  {availableCoupons.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "10px" }}>
                      {availableCoupons.map((c) => (
                        <button
                          type="button"
                          key={c.id}
                          onClick={() => handleApplyCoupon(c.code)}
                          title={c.description}
                          style={{
                            padding: "5px 9px",
                            borderRadius: "8px",
                            border: "1px solid #ffd5c8",
                            background: "#ffffff",
                            color: "#ff5a36",
                            fontSize: "11px",
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          {c.code}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>



            <div className="summary-row">
              <span>Subtotal</span>
              <strong>Rs. {subtotal}</strong>
            </div>

            <div className="summary-row">
              <span>Delivery fee</span>
              <strong>FREE</strong>
            </div>

           {discountAmount > 0 && (
              <div className="summary-row" style={{ color: "#15803d" }}>
                <span>Promo Discount ({appliedCoupon.code})</span>
                <strong>- Rs. {discountAmount}</strong>
              </div>
            )}


            <div className="summary-divider" />

            <div className="summary-total">
              <span>Total</span>
              <strong>Rs. {total}</strong>
            </div>

            <button
              type="button"
              className="place-order-btn"
              onClick={handlePlaceOrder}
              disabled={placingOrder}
            >
              {placingOrder ? "Placing order..." : "Place order"}
              <ShoppingBag size={19} />
            </button>

            <div className="secure-order">
              <ShieldCheck size={15} />
              <span>Your payment details are securely processed.</span>
            </div>
          </aside>
        </div>
      </div>

      {/* ADDRESS MODAL */}
      {showAddressModal && (
        <div className="address-modal-overlay">
          <div className="address-modal">
            <div className="address-modal-header">
              <div>
                <h2>Select delivery address</h2>
                <p>Choose where you want your food delivered.</p>
              </div>
              <button
                type="button"
                className="close-address-modal"
                onClick={() => {
                  setShowAddressModal(false);
                  setShowAddAddressForm(false);
                }}
              >
                <X size={22} />
              </button>
            </div>

            {!showAddAddressForm ? (
              <>
                <div className="saved-addresses">
                  {addresses.map((address) => (
                    <button
                      type="button"
                      key={address.id}
                      className={
                        selectedAddressId === address.id
                          ? "saved-address active"
                          : "saved-address"
                      }
                      onClick={() => {
                        setSelectedAddressId(address.id);
                        setShowAddressModal(false);
                      }}
                    >
                      <div>
                        <span className="address-label">
                          {address.type || "HOME"}
                        </span>
                        <h3>{address.name || user?.name}</h3>
                        <p>{address.addressLine}</p>
                        <p>
                          {address.city}, {address.state} - {address.pincode}
                        </p>
                        <p>Mobile: {address.mobile || user?.phone}</p>
                      </div>
                      {selectedAddressId === address.id && (
                        <div className="selected-address-check">
                          <Check size={17} />
                        </div>
                      )}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="add-new-address-btn"
                  onClick={() => setShowAddAddressForm(true)}
                >
                  <MapPin size={18} />
                  Add new address
                </button>
              </>
            ) : (
              <div className="add-address-form">
                <h3>Add new address</h3>

                <div className="address-type-buttons">
                  {["HOME", "WORK", "OTHER"].map((type) => (
                    <button
                      type="button"
                      key={type}
                      className={
                        newAddress.type === type
                          ? "address-type active"
                          : "address-type"
                      }
                      onClick={() => setNewAddress({ ...newAddress, type })}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                <div className="address-input-group">
                  <label>Full name</label>
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={newAddress.name}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, name: e.target.value })
                    }
                  />
                </div>

                <div className="address-input-group">
                  <label>Mobile number</label>
                  <input
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={newAddress.mobile}
                    onChange={(e) =>
                      setNewAddress({
                        ...newAddress,
                        mobile: e.target.value.replace(/\D/g, "").slice(0, 10),
                      })
                    }
                  />
                </div>

                <div className="address-input-group">
                  <label>Complete address</label>
                  <textarea
                    placeholder="House number, street, area"
                    value={newAddress.addressLine}
                    onChange={(e) =>
                      setNewAddress({
                        ...newAddress,
                        addressLine: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="address-input-group">
                  <label>City</label>
                  <input
                    type="text"
                    placeholder="Enter city"
                    value={newAddress.city}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, city: e.target.value })
                    }
                  />
                </div>

                <div className="address-input-group">
                  <label>State</label>
                  <input
                    type="text"
                    placeholder="Enter state"
                    value={newAddress.state}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, state: e.target.value })
                    }
                  />
                </div>

                <div className="address-input-group">
                  <label>PIN code</label>
                  <input
                    type="text"
                    placeholder="6-digit PIN code"
                    value={newAddress.pincode}
                    onChange={(e) =>
                      setNewAddress({
                        ...newAddress,
                        pincode: e.target.value.replace(/\D/g, "").slice(0, 6),
                      })
                    }
                  />
                </div>

                {addressError && (
                  <p className="payment-error">{addressError}</p>
                )}

                <div className="address-form-actions">
                  <button
                    type="button"
                    className="cancel-address-btn"
                    onClick={() => setShowAddAddressForm(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="save-address-btn"
                    onClick={handleAddAddress}
                  >
                    Save address
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default CheckoutPage;