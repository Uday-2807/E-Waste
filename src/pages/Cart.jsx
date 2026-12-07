
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Trash2,
  Plus,
  Minus,
  ShoppingCart,
  ShieldCheck
} from "lucide-react";
import PageContainer from "../components/PageContainer";
import SectionHeading from "../components/SectionHeading";
import EmptyState from "../components/EmptyState";
import {
  getCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  getCartSummary,
  checkoutDemoOrder
} from "../services/marketplaceService";
import { formatINR } from "../utils/formatCurrency";
import {
  isValidIndianPhone,
  isValidPincode,
  isValidEmail
} from "../utils/validation";
import { useAuth } from "../hooks/useAuth";
import "../styles/marketplace.css";

export default function Cart() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [cart, setCart] = useState([]);
  const [summary, setSummary] = useState({
    count: 0,
    totalRupees: 0,
    totalPaise: 0
  });
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutErrors, setCheckoutErrors] = useState({});
  const [checkoutMessage, setCheckoutMessage] = useState("");

  const [shippingDetails, setShippingDetails] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    city: "Bengaluru",
    pincode: ""
  });

  const loadCartData = () => {
    const items = getCart();
    setCart(items);
    setSummary(getCartSummary());
  };

  useEffect(() => {
    loadCartData();

    if (user) {
      setShippingDetails((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || "",
        email: prev.email || user.email || ""
      }));
    }
  }, [user]);

  const handleQuantityChange = (itemId, newQty) => {
    updateCartQuantity(itemId, newQty);
    loadCartData();
  };

  const handleRemove = (itemId) => {
    removeFromCart(itemId);
    loadCartData();
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setCheckoutMessage("");

    if (!user) {
      navigate("/login", {
        state: { from: "/cart" }
      });
      return;
    }

    const errors = {};

    if (!shippingDetails.fullName.trim()) {
      errors.fullName = "Name is required";
    }

    if (!isValidIndianPhone(shippingDetails.phone)) {
      errors.phone = "Valid 10-digit mobile required";
    }

    if (!isValidEmail(shippingDetails.email)) {
      errors.email = "Valid email required";
    }

    if (!shippingDetails.address.trim()) {
      errors.address = "Address is required";
    }

    if (!isValidPincode(shippingDetails.pincode)) {
      errors.pincode = "Valid 6-digit PIN required";
    }

    if (Object.keys(errors).length > 0) {
      setCheckoutErrors(errors);
      return;
    }

    setCheckoutErrors({});
    setIsCheckingOut(true);

    try {
      const orderResult = await checkoutDemoOrder(shippingDetails);

      if (!orderResult?.success) {
        throw new Error("Order could not be confirmed.");
      }

      loadCartData();

      navigate("/orders", {
        state: { newOrderId: orderResult.orderId }
      });
    } catch (err) {
      console.error("Checkout failed:", err);
      setCheckoutMessage(
        err.message || "Checkout failed. Please try again."
      );
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (cart.length === 0) {
    return (
      <PageContainer>
        <EmptyState
          icon={ShoppingCart}
          title="Your Cart is Empty"
          description="Browse our tested salvaged computer components to build sustainable electronics projects."
          actionText="Explore Marketplace"
          actionLink="/marketplace"
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <SectionHeading
        eyebrow="Circular Checkout"
        title="Shopping Cart & Salvage Order"
        subtitle="Review your reclaimed components before checkout."
      />

      <div className="cart-layout">
        <div className="cart-items-card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1.25rem",
              paddingBottom: "0.75rem",
              borderBottom: "1px solid var(--color-border)"
            }}
          >
            <h3 style={{ fontSize: "1.15rem", color: "var(--color-dark)" }}>
              Items in Cart ({summary.count})
            </h3>

            <button
              onClick={() => {
                clearCart();
                loadCartData();
              }}
              className="btn btn-outline btn-sm"
            >
              Clear Cart
            </button>
          </div>

          <div>
            {cart.map((item) => {
              const lineTotal = item.price * item.quantity;

              return (
                <div key={item.id} className="cart-item-row">
                  <img
                    src={item.image}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src =
                        item.fallbackImage || "/images/pcb.svg";
                    }}
                    alt={item.name}
                    className="cart-item-thumb"
                  />

                  <div>
                    <span
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--color-primary)",
                        fontWeight: 700,
                        textTransform: "uppercase"
                      }}
                    >
                      {item.category}
                    </span>

                    <h4
                      style={{
                        fontSize: "1rem",
                        color: "var(--color-dark)",
                        margin: "0.2rem 0"
                      }}
                    >
                      {item.name}
                    </h4>

                    <div
                      style={{
                        fontSize: "0.85rem",
                        color: "var(--color-text-secondary)"
                      }}
                    >
                      Unit Price: <strong>{formatINR(item.price)}</strong>
                      {" "}&bull; Max available: {item.maxAvailable}
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-end",
                      gap: "0.5rem"
                    }}
                  >
                    <div
                      style={{
                        fontSize: "1.15rem",
                        fontWeight: 800,
                        color: "var(--color-dark)"
                      }}
                    >
                      {formatINR(lineTotal)}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.75rem"
                      }}
                    >
                      <div className="qty-control-wrap">
                        <button
                          onClick={() =>
                            handleQuantityChange(item.id, item.quantity - 1)
                          }
                          className="qty-btn"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={13} />
                        </button>

                        <span className="qty-display">{item.quantity}</span>

                        <button
                          onClick={() =>
                            handleQuantityChange(item.id, item.quantity + 1)
                          }
                          className="qty-btn"
                          aria-label="Increase quantity"
                          disabled={item.quantity >= item.maxAvailable}
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <button
                        onClick={() => handleRemove(item.id)}
                        className="btn btn-sm btn-outline"
                        style={{
                          color: "var(--color-error)",
                          padding: "0.4rem"
                        }}
                        title="Remove Item"
                        aria-label="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: "1.5rem" }}>
            <Link to="/marketplace" className="btn btn-outline">
              &larr; Continue Shopping
            </Link>
          </div>
        </div>

        <aside className="checkout-sidebar">
          <h3
            style={{
              fontSize: "1.2rem",
              color: "var(--color-dark)",
              marginBottom: "1rem"
            }}
          >
            Order Summary
          </h3>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "0.6rem 0",
              borderBottom: "1px solid var(--color-border)",
              fontSize: "0.925rem"
            }}
          >
            <span style={{ color: "var(--color-text-secondary)" }}>
              Subtotal ({summary.count} items)
            </span>
            <strong>{formatINR(summary.totalRupees)}</strong>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "0.6rem 0",
              borderBottom: "1px solid var(--color-border)",
              fontSize: "0.925rem"
            }}
          >
            <span style={{ color: "var(--color-text-secondary)" }}>
              Campus Eco-Logistics
            </span>
            <strong style={{ color: "var(--color-primary)" }}>
              FREE (Demo)
            </strong>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "1rem 0",
              fontSize: "1.25rem",
              fontWeight: 800,
              color: "var(--color-dark)"
            }}
          >
            <span>Total Payable:</span>
            <span style={{ color: "var(--color-primary)" }}>
              {formatINR(summary.totalRupees)}
            </span>
          </div>

          {!user && (
            <p role="alert" style={{ color: "var(--color-error)" }}>
              Please sign in before placing an order.
              <Link to="/login"> Sign in</Link>
            </p>
          )}

          <form onSubmit={handleCheckoutSubmit} style={{ marginTop: "1rem" }}>
            <div
              style={{
                fontSize: "0.95rem",
                fontWeight: 700,
                color: "var(--color-dark)",
                marginBottom: "0.75rem"
              }}
            >
              Delivery Destination
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.65rem",
                marginBottom: "1.25rem"
              }}
            >
              <div>
                <input
                  type="text"
                  placeholder="Full Name *"
                  value={shippingDetails.fullName}
                  onChange={(e) =>
                    setShippingDetails({
                      ...shippingDetails,
                      fullName: e.target.value
                    })
                  }
                  className={`form-input ${checkoutErrors.fullName ? "input-error" : ""}`}
                  style={{ width: "100%" }}
                />
                {checkoutErrors.fullName && (
                  <div className="form-error-msg">
                    {checkoutErrors.fullName}
                  </div>
                )}
              </div>

              <div>
                <input
                  type="tel"
                  placeholder="10-digit Phone *"
                  value={shippingDetails.phone}
                  onChange={(e) =>
                    setShippingDetails({
                      ...shippingDetails,
                      phone: e.target.value
                    })
                  }
                  className={`form-input ${checkoutErrors.phone ? "input-error" : ""}`}
                  style={{ width: "100%" }}
                />
                {checkoutErrors.phone && (
                  <div className="form-error-msg">
                    {checkoutErrors.phone}
                  </div>
                )}
              </div>

              <div>
                <input
                  type="email"
                  placeholder="Email Address *"
                  value={shippingDetails.email}
                  onChange={(e) =>
                    setShippingDetails({
                      ...shippingDetails,
                      email: e.target.value
                    })
                  }
                  className={`form-input ${checkoutErrors.email ? "input-error" : ""}`}
                  style={{ width: "100%" }}
                />
                {checkoutErrors.email && (
                  <div className="form-error-msg">
                    {checkoutErrors.email}
                  </div>
                )}
              </div>

              <div>
                <input
                  type="text"
                  placeholder="Shipping Street Address *"
                  value={shippingDetails.address}
                  onChange={(e) =>
                    setShippingDetails({
                      ...shippingDetails,
                      address: e.target.value
                    })
                  }
                  className={`form-input ${checkoutErrors.address ? "input-error" : ""}`}
                  style={{ width: "100%" }}
                />
                {checkoutErrors.address && (
                  <div className="form-error-msg">
                    {checkoutErrors.address}
                  </div>
                )}
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "0.5rem"
                }}
              >
                <input
                  type="text"
                  placeholder="City"
                  value={shippingDetails.city}
                  onChange={(e) =>
                    setShippingDetails({
                      ...shippingDetails,
                      city: e.target.value
                    })
                  }
                  className="form-input"
                />

                <div>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="PIN Code *"
                    value={shippingDetails.pincode}
                    onChange={(e) =>
                      setShippingDetails({
                        ...shippingDetails,
                        pincode: e.target.value
                      })
                    }
                    className={`form-input ${checkoutErrors.pincode ? "input-error" : ""}`}
                  />
                  {checkoutErrors.pincode && (
                    <div className="form-error-msg">
                      {checkoutErrors.pincode}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {checkoutMessage && (
              <p role="alert" className="form-error-msg">
                {checkoutMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isCheckingOut || !user}
              className="btn btn-primary btn-lg"
              style={{ width: "100%" }}
            >
              <ShieldCheck size={18} />
              <span>
                {isCheckingOut ? "Processing Order..." : "Place Demo Order"}
              </span>
            </button>

            <p
              style={{
                textAlign: "center",
                fontSize: "0.75rem",
                color: "var(--color-text-muted)",
                marginTop: "0.75rem"
              }}
            >
              DEMO SIMULATION: No real payment is processed. Payment status
              remains Pending until a verified payment process confirms it.
            </p>
          </form>
        </aside>
      </div>
    </PageContainer>
  );
}
