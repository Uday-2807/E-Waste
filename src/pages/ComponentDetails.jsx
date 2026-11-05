import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  ShoppingCart,
  CheckCircle2,
  ShieldAlert,
  Cpu,
  Truck,
  Check,
  Plus,
  Minus
} from "lucide-react";
import PageContainer from "../components/PageContainer";
import { getComponentById, addToCart } from "../services/marketplaceService";
import { formatINR } from "../utils/formatCurrency";
import "../styles/marketplace.css";

export default function ComponentDetails() {
  const { id } = useParams();
  const [component, setComponent] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const item = getComponentById(id);
    setComponent(item);
  }, [id]);

  if (!component) {
    return (
      <PageContainer>
        <div style={{ textAlign: "center", padding: "4rem 1rem" }}>
          <h2 style={{ fontSize: "1.75rem", marginBottom: "1rem" }}>Component Not Found</h2>
          <p style={{ color: "var(--color-text-secondary)", marginBottom: "1.5rem" }}>
            The requested electronic component ID "{id}" is not available in our circular catalog.
          </p>
          <Link to="/marketplace" className="btn btn-primary">
            <ArrowLeft size={16} />
            <span>Return to Marketplace</span>
          </Link>
        </div>
      </PageContainer>
    );
  }

  const handleAddToCart = () => {
    const result = addToCart(component, quantity);
    if (result.success) {
      setFeedback({ type: "success", text: `Successfully added ${quantity} unit(s) to your cart!` });
    } else {
      setFeedback({ type: "error", text: result.message });
    }
    setTimeout(() => setFeedback(null), 3500);
  };

  const isBattery =
    component.category.toLowerCase().includes("battery") ||
    component.name.toLowerCase().includes("cell") ||
    component.name.toLowerCase().includes("18650");

  return (
    <PageContainer>
      <div style={{ marginBottom: "1.5rem" }}>
        <Link to="/marketplace" className="btn btn-outline btn-sm" style={{ display: "inline-flex" }}>
          <ArrowLeft size={16} />
          <span>Back to Marketplace</span>
        </Link>
      </div>

      <div className="details-layout">
        {/* Left Column: Image & Badges */}
        <div>
          <div className="details-image-box">
            <img
              src={component.image}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = component.fallbackImage || "/images/pcb.svg";
              }}
              alt={component.name}
              className="details-image"
            />
          </div>

          {/* Environmental Assurance Card */}
          <div className="card" style={{ marginTop: "1.5rem", backgroundColor: "var(--color-primary-light)", borderColor: "#C8E6CE" }}>
            <div style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
              <CheckCircle2 size={20} style={{ color: "var(--color-primary)", flexShrink: 0, marginTop: 2 }} />
              <div style={{ fontSize: "0.85rem", color: "var(--color-dark)", lineHeight: 1.5 }}>
                <strong>Circular Reuse Certified:</strong> Tested by certified technicians to divert
                functional electronics away from shredding and landfills.
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Specs & Purchase Actions */}
        <div>
          <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem" }}>
            <span className="product-category-tag">{component.category}</span>
            <span className="badge-demo">{component.condition}</span>
          </div>

          <h1 style={{ fontSize: "1.85rem", color: "var(--color-dark)", marginBottom: "0.75rem", lineHeight: 1.3 }}>
            {component.name}
          </h1>

          <div style={{ fontSize: "2rem", fontWeight: 800, color: "var(--color-primary)", marginBottom: "1.25rem" }}>
            {formatINR(component.price)}
          </div>

          <p style={{ color: "var(--color-text-secondary)", fontSize: "0.95rem", lineHeight: 1.6, marginBottom: "1.5rem" }}>
            {component.description}
          </p>

          {/* Technical Specifications */}
          <div className="details-specs-card">
            <div className="spec-item">
              <span className="spec-key">Diagnostic Test:</span>
              <span className="spec-val" style={{ color: "var(--color-primary)" }}>{component.testStatus}</span>
            </div>
            <div className="spec-item">
              <span className="spec-key">Sourced From:</span>
              <span className="spec-val">{component.sellerName}</span>
            </div>
            <div className="spec-item">
              <span className="spec-key">Stock Available:</span>
              <span className="spec-val">{component.quantity} units</span>
            </div>
            <div className="spec-item">
              <span className="spec-key">Part Identifier:</span>
              <span className="spec-val" style={{ fontFamily: "monospace" }}>{component.id}</span>
            </div>
          </div>

          {/* Battery Safety Warning Callout */}
          {isBattery && (
            <div className="battery-warning-card">
              <ShieldAlert size={24} style={{ color: "#D97706", flexShrink: 0 }} />
              <div>
                <strong>LITHIUM-ION SAFETY PROTOCOL:</strong> Harvested battery cells carry severe
                chemical and thermal hazards if shorted, overcharged, or punctured. Must be operated strictly
                with a dedicated Battery Management System (BMS). Never solder directly onto nickel tabs.
              </div>
            </div>
          )}

          {/* General Safety Note */}
          {component.safetyNotes && !isBattery && (
            <div style={{ backgroundColor: "#F8FAF8", border: "1px dashed var(--color-border)", borderRadius: "var(--radius-md)", padding: "0.75rem 1rem", fontSize: "0.825rem", color: "var(--color-text-secondary)", marginBottom: "1.5rem" }}>
              <strong>Handling Precautions:</strong> {component.safetyNotes}
            </div>
          )}

          {/* Feedback banner */}
          {feedback && (
            <div style={{ padding: "0.75rem 1rem", borderRadius: "var(--radius-md)", marginBottom: "1.25rem", backgroundColor: feedback.type === "success" ? "var(--color-primary-light)" : "#FEE2E2", color: feedback.type === "success" ? "var(--color-dark)" : "#991B1B", fontSize: "0.875rem", fontWeight: 600 }}>
              {feedback.text}
            </div>
          )}

          {/* Quantity and Add to Cart Row */}
          <div style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap", marginTop: "1.5rem" }}>
            <div className="qty-control-wrap">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="qty-btn"
                aria-label="Decrease quantity"
              >
                <Minus size={14} />
              </button>
              <span className="qty-display">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(component.quantity, q + 1))}
                className="qty-btn"
                aria-label="Increase quantity"
                disabled={quantity >= component.quantity}
              >
                <Plus size={14} />
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={component.quantity <= 0}
              className="btn btn-primary btn-lg"
              style={{ flexGrow: 1 }}
            >
              <ShoppingCart size={18} />
              <span>{component.quantity <= 0 ? "Out of Stock" : "Add to Cart"}</span>
            </button>

            <Link to="/cart" className="btn btn-secondary btn-lg">
              View Cart
            </Link>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}

