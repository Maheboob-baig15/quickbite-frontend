import {
  ArrowLeft,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";

import { useCart } from "../../context/CartContext";

import "./CartPage.css";

function CartPage() {
  const navigate = useNavigate();

  const {
    cartItems,
    totalItems,
    totalAmount,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
  } = useCart();


  // EMPTY CART

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">

        <div className="cart-container">

          <div className="empty-cart">

            <div className="empty-cart-icon">
              <ShoppingBag size={55} />
            </div>

            <h1>Your cart is empty</h1>

            <p>
              Looks like you haven't added anything yet.
              Explore our restaurants and find something delicious!
            </p>

            <Link
              to="/"
              className="continue-ordering-btn"
            >
              <ArrowLeft size={18} />
              Explore restaurants
            </Link>

          </div>

        </div>

      </div>
    );
  }


  return (
    <div className="cart-page">

      <div className="cart-container">


        {/* HEADER */}

        <div className="cart-header">

          <div>

            <Link
              to="/"
              className="back-to-restaurants"
            >
              <ArrowLeft size={18} />
              Continue ordering
            </Link>

            <h1>Your cart</h1>

            <p>
              {totalItems} item
              {totalItems > 1 ? "s" : ""} ready to order
            </p>

          </div>

        </div>


        <div className="cart-layout">


          {/* CART ITEMS */}

          <section className="cart-items-section">

            <div className="cart-items-header">

              <div>
                <p className="cart-label">
                  YOUR ORDER
                </p>

                <h2>Selected items</h2>
              </div>

              <span className="cart-item-count">
                {totalItems} items
              </span>

            </div>


            <div className="cart-items-list">

              {cartItems.map((item) => (

                <div
                  className="cart-item"
                  key={item.id}
                >

                  {/* FOOD IMAGE */}
                <div className="cart-food-image" style={{ overflow: "hidden" }}>
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    "🍽️"
                  )}
                </div>


                  {/* FOOD DETAILS */}

                  <div className="cart-item-info">

                    <span className="cart-restaurant-name">
                      {item.restaurantName}
                    </span>

                    <h3>
                      {item.name}
                    </h3>

                    <p>
                      ₹{item.price} each
                    </p>

                  </div>


                  {/* QUANTITY */}

                  <div className="cart-quantity-control">

                    <button
                      onClick={() =>
                        decreaseQuantity(item.id)
                      }
                    >
                      <Minus size={16} />
                    </button>

                    <span>
                      {item.quantity}
                    </span>

                    <button
                      onClick={() =>
                        increaseQuantity(item.id)
                      }
                    >
                      <Plus size={16} />
                    </button>

                  </div>


                  {/* PRICE */}

                  <div className="cart-item-price">

                    <strong>
                      ₹{item.price * item.quantity}
                    </strong>

                    <button
                      className="remove-cart-item"
                      onClick={() =>
                        removeFromCart(item.id)
                      }
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                </div>

              ))}

            </div>

          </section>


          {/* ORDER SUMMARY */}

          <aside className="cart-summary">

            <p className="summary-label">
              ORDER SUMMARY
            </p>

            <h2>Payment details</h2>


            <div className="summary-details">

              <div>
                <span>Subtotal</span>

                <strong>
                  ₹{totalAmount}
                </strong>
              </div>


              <div>
                <span>Delivery fee</span>

                <strong>
                  FREE
                </strong>
              </div>


              <div className="summary-total">

                <span>Total</span>

                <strong>
                  ₹{totalAmount}
                </strong>

              </div>

            </div>


            <button
              className="checkout-btn"
              onClick={() => navigate("/checkout")}
            >

              Proceed to checkout

              <ArrowRight size={19} />

            </button>


            <p className="cart-note">
              You'll select your delivery address on the next page.
            </p>

          </aside>

        </div>

      </div>

    </div>
  );
}

export default CartPage;