
import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  ShoppingBag,
  MapPin,
  CheckCircle2
} from "lucide-react";

import PageContainer from "../components/PageContainer";
import SectionHeading from "../components/SectionHeading";
import EmptyState from "../components/EmptyState";
import {
  fetchMyOrdersAsync
} from "../services/marketplaceService";
import { formatINR } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatDate";
import "../styles/marketplace.css";

export default function Orders() {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const newOrderId = location.state?.newOrderId || null;

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      try {
        setLoading(true);
        setError("");

        const result = await fetchMyOrdersAsync();

        if (active) setOrders(result);
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load your orders.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOrders();

    return () => {
      active = false;
    };
  }, []);

  return (
    <PageContainer>
      <SectionHeading
        eyebrow="Marketplace Order Ledger"
        title="My Salvaged Orders"
        subtitle="Review your orders for salvaged and tested electronics components."
      />

      {newOrderId && (
        <div
          className="card"
          style={{
            backgroundColor: "var(--color-primary-light)",
            borderColor: "#C8E6CE",
            marginBottom: "2rem",
            display: "flex",
            alignItems: "center",
            gap: "1rem"
          }}
        >
          <CheckCircle2
            size={24}
            style={{
              color: "var(--color-primary)",
              flexShrink: 0
            }}
          />
          <div>
            <strong>
              Order {newOrderId} Placed Successfully!
            </strong>
            <p style={{ margin: "0.2rem 0 0" }}>
              Your order has been saved. No real payment has been charged.
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="card">Loading your orders...</div>
      ) : error ? (
        <div className="card" role="alert">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No Orders Found"
          description="You haven't placed any component orders yet."
          actionText="Browse Marketplace"
          actionLink="/marketplace"
        />
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "1.5rem"
          }}
        >
          {orders.map((order) => (
            <div
              key={order.id}
              className="card"
              style={{ padding: "1.75rem" }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  flexWrap: "wrap",
                  gap: "1rem",
                  paddingBottom: "1rem",
                  borderBottom: "1px solid var(--color-border)"
                }}
              >
                <div>
                  <strong
                    style={{
                      color: "var(--color-primary)",
                      fontFamily: "monospace"
                    }}
                  >
                    {order.id}
                  </strong>
                  <div style={{ marginTop: "0.4rem" }}>
                    <span className="badge-demo">
                      {order.status}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: "0.85rem",
                      color: "var(--color-text-secondary)",
                      marginTop: "0.4rem"
                    }}
                  >
                    Placed on {formatDate(order.createdAt, true)}
                    {" "}• Tracking: {order.trackingReference || "Pending"}
                  </div>
                </div>

                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "1.25rem", fontWeight: 800 }}>
                    {formatINR(order.totalRupees)}
                  </div>
                  <div style={{ fontSize: "0.8rem" }}>
                    Payment: {order.paymentMethod}
                    {" "}({order.paymentStatus || "Pending"})
                  </div>
                </div>
              </div>

              <div style={{ margin: "1.25rem 0" }}>
                <h5 style={{ marginBottom: "0.75rem" }}>
                  Components Ordered ({order.itemCount} units)
                </h5>

                {order.items.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "1rem",
                      padding: "0.5rem 0"
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.85rem"
                      }}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = "/images/pcb.svg";
                        }}
                        style={{
                          width: 44,
                          height: 44,
                          objectFit: "cover",
                          borderRadius: 6
                        }}
                      />
                      <div>
                        <div style={{ fontWeight: 700 }}>
                          {item.name}
                        </div>
                        <div style={{ fontSize: "0.8rem" }}>
                          Qty: {item.quantity} × {formatINR(item.price)}
                        </div>
                      </div>
                    </div>

                    <strong>
                      {formatINR(item.price * item.quantity)}
                    </strong>
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.4rem",
                  paddingTop: "1rem",
                  borderTop: "1px dashed var(--color-border)",
                  fontSize: "0.85rem",
                  flexWrap: "wrap"
                }}
              >
                <MapPin size={15} />
                Ship To: {order.customer.fullName},{" "}
                {order.customer.shippingAddress},{" "}
                {order.customer.city} - {order.customer.pincode}
              </div>
            </div>
          ))}
        </div>
      )}
    </PageContainer>
  );
}
