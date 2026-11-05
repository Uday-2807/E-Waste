import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Filter,
  ShoppingBag,
  CheckCircle,
  AlertTriangle,
  ArrowUpDown,
  ShoppingCart,
  Plus
} from "lucide-react";
import PageContainer from "../components/PageContainer";
import SectionHeading from "../components/SectionHeading";
import EmptyState from "../components/EmptyState";
import { getAllComponents, addToCart } from "../services/marketplaceService";
import { CATEGORIES } from "../data/sampleComponents";
import { formatINR } from "../utils/formatCurrency";
import "../styles/marketplace.css";

export default function Marketplace() {
  const [components, setComponents] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [sortBy, setSortBy] = useState("default");
  const [cartNotice, setCartNotice] = useState(null);

  useEffect(() => {
    setComponents(getAllComponents());
  }, []);

  // Filter & Search logic
  const filteredComponents = components
    .filter((comp) => {
      const matchesSearch =
        comp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        comp.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategory === "All Categories" || comp.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === "price-low") return a.price - b.price;
      if (sortBy === "price-high") return b.price - a.price;
      if (sortBy === "name-asc") return a.name.localeCompare(b.name);
      return 0;
    });

  const handleAddToCart = (e, component) => {
    e.preventDefault();
    e.stopPropagation();

    const res = addToCart(component, 1);
    if (res.success) {
      setCartNotice({
        type: "success",
        text: `Added "${component.name}" to cart!`
      });
    } else {
      setCartNotice({
        type: "error",
        text: res.message
      });
    }

    // Auto clear notification after 3s
    setTimeout(() => {
      setCartNotice(null);
    }, 3200);
  };

  return (
    <PageContainer>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem", marginBottom: "1rem" }}>
        <SectionHeading
          eyebrow="Circular Hardware Reuse"
          title="Salvaged Components Marketplace"
          subtitle="Purchase authentic, bench-tested computer components harvested from retired corporate electronics."
        />
        <Link to="/cart" className="btn btn-primary btn-sm">
          <ShoppingCart size={16} />
          <span>Go to Cart</span>
        </Link>
      </div>

      {/* Cart Feedback Toast */}
      {cartNotice && (
        <div
          className="card"
          style={{
            backgroundColor: cartNotice.type === "success" ? "var(--color-primary-light)" : "#FEE2E2",
            borderColor: cartNotice.type === "success" ? "#C8E6CE" : "#FCA5A5",
            color: cartNotice.type === "success" ? "var(--color-dark)" : "#991B1B",
            padding: "0.85rem 1.25rem",
            marginBottom: "1.5rem",
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            {cartNotice.type === "success" ? (
              <CheckCircle size={18} style={{ color: "var(--color-primary)" }} />
            ) : (
              <AlertTriangle size={18} style={{ color: "var(--color-error)" }} />
            )}
            <span>{cartNotice.text}</span>
          </div>
          <button onClick={() => setCartNotice(null)} className="btn btn-sm btn-outline">
            Close
          </button>
        </div>
      )}

      {/* Toolbar: Search, Category Filter, and Sorting */}
      <div className="marketplace-toolbar">
        <div className="search-input-wrap">
          <Search size={18} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search RAM, fans, screens, cables..."
            className="search-input"
          />
        </div>

        <div className="filter-actions-row">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="toolbar-select"
            aria-label="Filter by Category"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="toolbar-select"
            aria-label="Sort Components"
          >
            <option value="default">Sort by: Featured</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="name-asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Catalog Grid */}
      {filteredComponents.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No components match your search"
          description="Try broadening your search query or selecting 'All Categories'."
          actionText="Clear Filters"
          onActionClick={() => {
            setSearchQuery("");
            setSelectedCategory("All Categories");
          }}
        />
      ) : (
        <div className="catalog-grid">
          {filteredComponents.map((item) => (
            <div key={item.id} className="product-card">
              <Link to={`/marketplace/${item.id}`} className="product-image-wrap">
                <img
                  src={item.image}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = item.fallbackImage || "/images/pcb.svg";
                  }}
                  alt={item.name}
                  className="product-image"
                  loading="lazy"
                />
                <span className="product-badge-condition">{item.condition}</span>
              </Link>

              <div className="product-content">
                <span className="product-category-tag">{item.category}</span>
                <Link to={`/marketplace/${item.id}`} style={{ color: "inherit" }}>
                  <h4 className="product-name" title={item.name}>{item.name}</h4>
                </Link>

                <p style={{ fontSize: "0.825rem", color: "var(--color-text-secondary)", marginBottom: "0.85rem", flexGrow: 1, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  {item.description}
                </p>

                <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", marginBottom: "0.75rem" }}>
                  Stock available: <strong>{item.quantity} units</strong>
                </div>

                <div className="product-footer">
                  <div className="product-price">{formatINR(item.price)}</div>
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    <Link to={`/marketplace/${item.id}`} className="btn btn-outline btn-sm">
                      Details
                    </Link>
                    <button
                      onClick={(e) => handleAddToCart(e, item)}
                      disabled={item.quantity <= 0}
                      className="btn btn-primary btn-sm"
                      title="Add to Cart"
                    >
                      <Plus size={14} />
                      <span>{item.quantity <= 0 ? "Sold Out" : "Add"}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </PageContainer>
  );
}

