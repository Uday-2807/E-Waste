import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  PackageCheck,
  ShoppingBag,
  Clock,
  MapPin,
  CheckCircle2,
  ArrowRight,
  ExternalLink
} from "lucide-react";
import PageContainer from "../components/PageContainer";
import SectionHeading from "../components/SectionHeading";
import EmptyState from "../components/EmptyState";
import StatusBadge from "../components/StatusBadge";
import { getAllOrders } from "../services/marketplaceService";
import { formatINR } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatDate";
import "../styles/marketplace.css";

export default function Orders() {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const newOrderId = location.state?.newOrderId || null;

  useEffect(() => {
    setOrders(getAllOrders());
  }, []);

  return (
    <PageContainer>
      <SectionHeading
        eyebrow="Marketplace Order Ledger"
        title="My Salvaged Orders"
        subtitle="Review your simulated orders for salvaged and tested electronics components."
      />

      {newOrderId && (
        <div className="card" style={{ backgroundColor: "var(--color-primary-light)", borderColor: "#C8E6CE", marginBottom: "2rem", display: "flex", alignItems: "center", gap: "1rem" }}>
          <CheckCircle2 size={24} style={{ color: "var(--color-primary)", flexShrink: 0 }} />
          <div>
            <strong style={{ color: "var(--color-dark)", fontSize: "1rem" }}>
              Order {newOrderId} Placed Successfully!
            </strong>
            <p style={{ margin: "0.2rem 0 0", color: "var(--color-text-secondary)", fontSize: "0.85rem" }}>
              Your simulated circular electronics order has been stored in demo storage. No payment has been charged.
            </p>
          </div>
        </div>
      )}

      {orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No Orders Found"
          description="You haven't placed any component orders yet. Check out our tested salvage catalog to get started."
          actionText="Browse Marketplace"
          actionLink="/marketplace"
        />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {orders.map((order) => (
            <div key={order.id} className="card" style={{ padding: "1.75rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem", paddingBottom: "1rem", borderBottom: "1px solid var(--color-border)" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                    <span style={{ fontWeight: 800, fontSize: "1.1rem", color: "var(--color-primary)", fontFamily: "monospace" }}>
                      {order.id}
                    </span>
                    <span className="badge-demo">{order.status}</span>
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "var(--color-text-secondary)", marginTop: "0.25rem" }}>
                    Placed on {formatDate(order.createdAt, true)} &bull; Tracking: {order.trackingReference}
                  </div>
                </div>

                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--color-dark)" }}>
                    {formatINR(order.totalRupees)}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
                    Payment: {order.paymentMethod}
                  </div>
                </div>
              </div>

              {/* Items List */}
              <div style={{ margin: "1.25rem 0" }}>
                <h5 style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--color-text-muted)", marginBottom: "0.75rem" }}>
                  Components Ordered ({order.itemCount} items)
                </h5>

                <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "0.75rem" }}>
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.5rem 0", fontSize: "0.9rem" }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "0.85rem" }}>
                        <img
                          src={item.image}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = item.fallbackImage || "/images/pcb.svg";
                          }}
                          alt={item.name}
                          style={{ width: 44, height: 44, borderRadius: 6, objectFit: "cover", border: "1px solid var(--color-border)" }}
                        />
                        <div>
                          <div style={{ fontWeight: 700, color: "var(--color-dark)" }}>{item.name}</div>
                          <div style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)" }}>
                            Qty: {item.quantity} &times; {formatINR(item.price)}
                          </div>
                        </div>
                      </div>

                      <div style={{ fontWeight: 700, color: "var(--color-dark)" }}>
                        {formatINR(item.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Shipping Address Footer */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "1rem", borderTop: "1px dashed var(--color-border)", fontSize: "0.85rem", color: "var(--color-text-secondary)", flexWrap: "wrap", gap: "0.5rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <MapPin size={15} style={{ color: "var(--color-primary)" }} />
                  <span>Ship To: {order.customer.fullName}, {order.customer.shippingAddress}, {order.customer.city} - {order.customer.pincode}</span>
                </div>
                <span className="badge-demo">Academic Simulation</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </PageContainer>
  );
}

