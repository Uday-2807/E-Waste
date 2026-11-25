import React from "react";
import { Link } from "react-router-dom";
import {
  ScanLine,
  Truck,
  ShieldCheck,
  FileCheck2,
  ShoppingBag,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Layers,
  Recycle,
  Scale,
} from "lucide-react";
import SectionHeading from "../components/SectionHeading";
import FeatureCard from "../components/FeatureCard";
import StatCard from "../components/StatCard";
import { SAMPLE_COMPONENTS } from "../data/sampleComponents";
import { formatINR } from "../utils/formatCurrency";
import "../styles/home.css";

export default function Home() {
  const featuredComponents = SAMPLE_COMPONENTS.slice(0, 4);

  return (
    <div className="home-page">
      {/* 1. Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-content">
              <div className="hero-badge">
                <Sparkles size={14} />
                <span>Student Academic Project &bull; Circular Economy</span>
              </div>
              <h1 className="hero-title">
                Your old electronics. <span>A greener future.</span>
              </h1>
              <p className="hero-description">
                Transform electronic waste into sustainable opportunity. EcoLoop
                combines AI device recognition, educational data sanitization,
                doorstep recycling logistics, and a circular marketplace for
                tested reusable computer components.
              </p>

              <div className="hero-actions">
                <Link to="/pickup" className="btn btn-primary btn-lg">
                  <Truck size={18} />
                  <span>Schedule a Pickup</span>
                </Link>
                <Link to="/scan" className="btn btn-secondary btn-lg">
                  <ScanLine size={18} />
                  <span>Try AI Scan</span>
                </Link>
              </div>

              <div className="hero-trust-row">
                <div className="trust-item">
                  <CheckCircle2 size={16} />
                  <span>Doorstep Collection</span>
                </div>
                <div className="trust-item">
                  <CheckCircle2 size={16} />
                  <span>Zero-Landfill Commitment</span>
                </div>
                <div className="trust-item">
                  <CheckCircle2 size={16} />
                  <span>Data Safety Checklists</span>
                </div>
              </div>
            </div>

            {/* Visual Hero Card */}
            <div className="hero-visual-card">
              <div className="hero-img-wrap">
                <img
                  src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "/images/hero-electronics.svg";
                  }}
                  alt="Responsible e-waste recycling and circuit diagnostics"
                  className="hero-img"
                  loading="lazy"
                />
                <div className="hero-float-badge">
                  <div>
                    <div className="float-badge-title">AI Smart Sorting</div>
                    <div className="float-badge-sub">
                      Computer Vision Device Intake
                    </div>
                  </div>
                  <Link to="/scan" className="btn btn-primary btn-sm">
                    Scan Now
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Illustrative Impact Statistics */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            <StatCard
              icon={Cpu}
              value="12,480+"
              label="Devices Collected"
              note="Illustrative demo metric"
            />
            <StatCard
              icon={Layers}
              value="4,920+"
              label="Components Reused"
              note="Illustrative demo metric"
            />
            <StatCard
              icon={Truck}
              value="8,350+"
              label="Pickups Completed"
              note="Illustrative demo metric"
            />
            <StatCard
              icon={Scale}
              value="18.4 Tons"
              label="E-Waste Diverted"
              note="Illustrative demo metric"
            />
          </div>
        </div>
      </section>

      {/* 3. Services Section */}
      <section className="services-section">
        <div className="container">
          <SectionHeading
            eyebrow="Our Core Capabilities"
            title="A Complete Circular Lifecycle"
            subtitle="Explore how EcoLoop unites artificial intelligence, doorstep logistics, data sanitization, and hardware repurposing."
            center
          />

          <div className="services-grid">
            <FeatureCard
              icon={ScanLine}
              title="AI Smart Scan"
              description="Upload or take a photo of your old device. Our simulated AI classifies hardware, estimates salvageable components, and pre-fills pickup details."
              linkTo="/scan"
              linkText="Try AI Classifier"
            />
            <FeatureCard
              icon={Truck}
              title="Doorstep E-Waste Pickup"
              description="Schedule a doorstep collection for old laptops, monitors, smartphones, and cables with customized time slots and instant tracking."
              linkTo="/pickup"
              linkText="Book Collection"
            />
            <FeatureCard
              icon={ShieldCheck}
              title="Data-Wipe Guide"
              description="Interactive step-by-step data sanitization checklists for Windows, Mac, Android, iOS, and external drives before handing over devices."
              linkTo="/data-wipe"
              linkText="View Sanitization Steps"
            />
            <FeatureCard
              icon={FileCheck2}
              title="Verified Disposal Certificates"
              description="Receive formal green recycling certificates detailing recovered precious metals, plastic fractions, and avoided CO₂ footprint."
              linkTo="/certificates"
              linkText="Browse Certificates"
            />
            <FeatureCard
              icon={ShoppingBag}
              title="Salvaged Component Marketplace"
              description="Give electronics a second life. Buy and sell tested RAM, cooling fans, display panels, heatsinks, and PCBs at student-friendly prices."
              linkTo="/marketplace"
              linkText="Explore Marketplace"
            />
            <FeatureCard
              icon={Recycle}
              title="Certified Recycler Network"
              description="Connecting verified local e-waste processing hubs adhering to Central Pollution Control Board (CPCB) recycling mandates."
              linkTo="/recycler-dashboard"
              linkText="Recycler Portal"
            />
          </div>
        </div>
      </section>

      {/* 4. How It Works Section */}
      <section className="steps-section">
        <div className="container">
          <SectionHeading
            eyebrow="Simple 5-Step Process"
            title="How EcoLoop Works"
            subtitle="From your drawer to verified reuse or zero-landfill material recovery."
            center
          />

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number">1</div>
              <h4 className="step-title">Scan Device</h4>
              <p className="step-desc">
                Take a photo or upload an image to identify category and
                condition using AI.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number">2</div>
              <h4 className="step-title">Sanitize Data</h4>
              <p className="step-desc">
                Follow our interactive OS checklists to safely back up and wipe
                personal accounts.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number">3</div>
              <h4 className="step-title">Schedule Pickup</h4>
              <p className="step-desc">
                Choose a preferred date and time window for doorstep collection.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number">4</div>
              <h4 className="step-title">Recycler Audit</h4>
              <p className="step-desc">
                Authorized facilities inspect, dismantle, and test components
                for salvage.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number">5</div>
              <h4 className="step-title">Reuse & Certify</h4>
              <p className="step-desc">
                Working components enter the marketplace; non-reusable materials
                yield green certificates.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Featured Marketplace Components */}
      <section className="featured-section">
        <div className="container">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              marginBottom: "2rem",
              flexWrap: "wrap",
              gap: "1rem",
            }}
          >
            <SectionHeading
              eyebrow="Circular Marketplace"
              title="Tested Salvaged Components"
              subtitle="Functional parts extracted from retired hardware, tested and ready for college projects."
            />
            <Link to="/marketplace" className="btn btn-outline">
              <span>View All Inventory</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="featured-grid">
            {featuredComponents.map((item) => (
              <div key={item.id} className="product-card">
                <div className="product-image-wrap">
                  <img
                    src={item.image}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src =
                        item.fallbackImage || "/images/ram.svg";
                    }}
                    alt={item.name}
                    className="product-image"
                    loading="lazy"
                  />
                  <span className="product-badge-condition">
                    {item.condition}
                  </span>
                </div>
                <div className="product-content">
                  <span className="product-category-tag">{item.category}</span>
                  <h4 className="product-name" title={item.name}>
                    {item.name}
                  </h4>
                  <div className="product-footer">
                    <span className="product-price">
                      {formatINR(item.price)}
                    </span>
                    <Link
                      to={`/marketplace/${item.id}`}
                      className="btn btn-primary btn-sm"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Call To Action Banner */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-banner">
            <h2>Ready to Clear Your Tech Clutter?</h2>
            <p>
              Join thousands of conscious citizens and college makers preventing
              toxic heavy metals from entering groundwater. Schedule your
              doorstep e-waste collection in under 2 minutes.
            </p>
            <div className="cta-actions">
              <Link
                to="/pickup"
                className="btn btn-secondary btn-lg"
                style={{ backgroundColor: "#ffffff", color: "#143B26" }}
              >
                <Truck size={18} />
                <span>Schedule a Pickup</span>
              </Link>
              <Link
                to="/scan"
                className="btn btn-primary btn-lg"
                style={{
                  background: "#D9F36A",
                  border: "1px solid #C5E85B",
                  color: "#123B2A",
                  fontWeight: 700,
                  boxShadow: "0 5px 18px rgba(217, 243, 106, 0.2)",
                }}
              >
                <ScanLine size={18} />
                <span>Try AI Scan</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
