import React, { useState, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import {
  Truck,
  Package,
  MapPin,
  Calendar,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  FileText,
  UserCheck,
  History,
} from "lucide-react";

import PageContainer from "../components/PageContainer";
import SectionHeading from "../components/SectionHeading";
import { ITEM_CATEGORIES, TIME_SLOTS } from "../data/samplePickups";
import { createPickup } from "../services/pickupService";
import { validatePickupForm } from "../utils/validation";
import { getMinDateString, formatDate } from "../utils/formatDate";
import { useAuth } from "../hooks/useAuth";
import "../styles/pickup.css";

export default function Pickup() {
  const location = useLocation();
  const { user } = useAuth();

  // Initial State from AI scan or auth user
  const scannedState = location.state?.scannedItem || null;

  const [formData, setFormData] = useState({
    itemName: "",
    category: "Laptop",
    brandModel: "",
    condition: "Powers on / Partially Working",
    quantity: 1,
    estimatedWeight: "",
    fullName: "",
    phone: "",
    email: "",
    address: "",
    city: "Bengaluru",
    pincode: "",
    preferredDate: getMinDateString(1),
    timeSlot: TIME_SLOTS[0],
    instructions: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdPickup, setCreatedPickup] = useState(null);
  const [wasPrefilled, setWasPrefilled] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [submitError, setSubmitError] = useState("");

  // Fields belonging to each step
  const stepFields = [
    ["itemName", "category", "condition", "quantity"],
    ["fullName", "phone", "email"],
    ["address", "city", "pincode"],
    ["preferredDate", "timeSlot"],
  ];

  const stepTitles = [
    "Device Details",
    "Contact Details",
    "Pickup Address",
    "Schedule",
  ];

  // Load prefill from route state or sessionStorage (runs once)
  useEffect(() => {
    let prefill = scannedState;

    if (!prefill) {
      try {
        const stored = sessionStorage.getItem("ecoloop_scan_prefill");
        if (stored) prefill = JSON.parse(stored);
      } catch (e) {
        console.warn(e);
      }
    }

    if (prefill) {
      setFormData((prev) => ({
        ...prev,
        itemName: prefill.itemName || prev.itemName,
        category: prefill.category || prev.category,
        condition: prefill.condition || prev.condition,
      }));

      setWasPrefilled(true);
    }
  }, []);

  // Auto-fill customer details if logged in
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || "",
        email: prev.email || user.email || "",
      }));
    }
  }, [user]);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors.submit) {
      setErrors((prev) => ({ ...prev, submit: "" }));
    }

    // Clear error for field
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: null,
      }));
    }
  };

  // Validate current step and move forward
  const handleNext = () => {
    const validation = validatePickupForm(formData);
    const stepErrors = {};

    stepFields[currentStep].forEach((field) => {
      if (validation.errors[field]) {
        stepErrors[field] = validation.errors[field];
      }
    });

    setErrors((prev) => ({
      ...prev,
      ...stepErrors,
    }));

    if (Object.keys(stepErrors).length > 0) {
      window.scrollTo({
        top: 180,
        behavior: "smooth",
      });
      return;
    }

    setCurrentStep((prev) => Math.min(prev + 1, 3));

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Move to previous step
  const handlePrevious = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Final form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (currentStep !== 3) {
  handleNext();
  return;
}

if (isSubmitting) return;

    const validation = validatePickupForm(formData);

    if (!validation.isValid) {
      setErrors(validation.errors);

      const firstInvalidStep = stepFields.findIndex((fields) =>
        fields.some((field) => validation.errors[field])
      );

      if (firstInvalidStep !== -1) {
        setCurrentStep(firstInvalidStep);
      }

      window.scrollTo({
        top: 180,
        behavior: "smooth",
      });

      return;
    }

    setSubmitError("");
    setIsSubmitting(true);
    setErrors((prev) => ({ ...prev, submit: "" }));

    try {
      const result = await createPickup(formData);
      setCreatedPickup(result);

      try {
        sessionStorage.removeItem("ecoloop_scan_prefill");
      } catch (storageError) {
        console.warn("Could not clear saved scan details:", storageError);
      }
    } catch (error) {
      console.error("Pickup submission error:", error);
      setErrors((prev) => ({
        ...prev,
        submit: error.message || "Could not submit your pickup request. Please try again.",
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Success screen after pickup submission
  if (createdPickup) {
    return (
      <PageContainer>
        <div className="pickup-success-card">
          <div className="success-icon-wrap">
            <CheckCircle2 size={42} />
          </div>

          <span className="badge-demo">Pickup Request Submitted</span>

          <h2
            style={{
              fontSize: "1.9rem",
              color: "var(--color-dark)",
              marginTop: "0.5rem",
            }}
          >
            Pickup Request Confirmed!
          </h2>

          <p
            style={{
              color: "var(--color-text-secondary)",
              maxWidth: "520px",
              margin: "0.5rem auto 1rem",
            }}
          >
            Thank you, <strong>{createdPickup.fullName}</strong>. Your e-waste
            pickup request has been saved to the EcoLoop database. You can
            track its status from your pickup dashboard.
          </p>

          <div>
            <div
              style={{
                fontSize: "0.85rem",
                color: "var(--color-text-muted)",
              }}
            >
              Pickup Tracking ID
            </div>

            <div className="success-pickup-id">{createdPickup.id}</div>
          </div>

          <div
            className="card"
            style={{
              maxWidth: "480px",
              margin: "0 auto 2rem",
              textAlign: "left",
              fontSize: "0.9rem",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "0.5rem",
              }}
            >
              <span style={{ color: "var(--color-text-secondary)" }}>
                Device:
              </span>
              <strong>
                {createdPickup.itemName} ({createdPickup.category})
              </strong>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "0.5rem",
              }}
            >
              <span style={{ color: "var(--color-text-secondary)" }}>
                Date & Time:
              </span>
              <strong>
                {formatDate(createdPickup.preferredDate)}(
                {createdPickup.timeSlot})
              </strong>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "0.5rem",
              }}
            >
              <span style={{ color: "var(--color-text-secondary)" }}>
                Destination:
              </span>
              <span>
                {createdPickup.city} - {createdPickup.pincode}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span style={{ color: "var(--color-text-secondary)" }}>
                Initial Status:
              </span>
              <strong style={{ color: "var(--color-primary)" }}>
                {createdPickup.status}
              </strong>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "1rem",
              flexWrap: "wrap",
            }}
          >
            <Link to="/my-pickups" className="btn btn-primary btn-lg">
              <Truck size={18} />
              <span>View My Pickups</span>
            </Link>

            <Link to="/data-wipe" className="btn btn-secondary btn-lg">
              <FileText size={18} />
              <span>Sanitize Your Data</span>
            </Link>

            <button
              onClick={() => {
                setCreatedPickup(null);
                setCurrentStep(0);
                setErrors({});
                setFormData((prev) => ({
                  ...prev,
                  itemName: "",
                  brandModel: "",
                }));
              }}
              className="btn btn-outline btn-lg"
            >
              Book Another
            </button>
          </div>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <SectionHeading
        eyebrow="Doorstep E-Waste Logistics"
        title="Schedule an E-Waste Pickup"
        subtitle="Book a verified collection for retired computing hardware, mobile devices, and cables. Fast, safe, and zero-landfill committed."
        center
      />

      {/* MY PICKUP SCHEDULES SECTION */}
      <div className="pickup-history-section">
        <div className="pickup-history-content">
          <div className="pickup-history-icon">
            <History size={26} />
          </div>

          <div>
            <h3>Already Scheduled a Pickup?</h3>
            <p>
              View your ongoing pickups, track collection status, and access
              your previous pickup history.
            </p>
          </div>
        </div>

        <Link to="/my-pickups" className="btn btn-primary btn-lg">
          <Truck size={18} />
          <span>View My Pickup Schedules</span>
        </Link>
      </div>

      {/* AI PREFILL BANNER */}
      {wasPrefilled && (
        <div className="prefill-banner">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <Sparkles size={18} style={{ color: "var(--color-primary)" }} />
            <span>
              Pre-filled with device details recognized by the
              <strong> AI Device Scanner</strong>.
            </span>
          </div>

          <span className="badge-demo">Auto-Populated</span>
        </div>
      )}

      <div className="pickup-page-layout">
        {/* FORM COLUMN */}
        <form onSubmit={handleSubmit} className="pickup-form-card" noValidate>
          {errors.submit && (
            <div className="form-error-msg" role="alert" style={{ marginBottom: "1rem" }}>
              <AlertCircle size={14} />
              {errors.submit}
            </div>
          )}

          {/* FORM PROGRESS INDICATOR */}
          <div className="pickup-stepper">
            <div className="pickup-stepper-heading">
              <strong>Step {currentStep + 1} of 4</strong>
            </div>

            <div className="pickup-stepper-track">
              <div
                className="pickup-stepper-fill"
                style={{
                  width: `${((currentStep + 1) / 4) * 100}%`,
                }}
              />
            </div>

            <div className="pickup-stepper-labels">
              {stepTitles.map((title, index) => (
                <div
                  key={title}
                  className={`pickup-stepper-item ${
                    index === currentStep ? "active" : ""
                  } ${index < currentStep ? "completed" : ""}`}
                >
                  <div className="pickup-stepper-number">
                    {index < currentStep ? (
                      <CheckCircle2 size={16} />
                    ) : (
                      index + 1
                    )}
                  </div>

                  <span>{title}</span>
                </div>
              ))}
            </div>
          </div>

          {/* STEP 1: DEVICE DETAILS */}
          {currentStep === 0 && (
            <>
              <div className="form-section-title">
                <Package size={20} />
                <span>1. Hardware & Device Specifications</span>
              </div>

              <div className="form-row form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="itemName">
                    Item / Device Name *
                  </label>

                  <input
                    id="itemName"
                    name="itemName"
                    type="text"
                    value={formData.itemName}
                    onChange={handleChange}
                    placeholder="e.g. Dell Inspiron 15 or Old iPad"
                    className={`form-input ${
                      errors.itemName ? "input-error" : ""
                    }`}
                  />

                  {errors.itemName && (
                    <span className="form-error-msg">
                      <AlertCircle size={12} />
                      {errors.itemName}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="category">
                    Device Category *
                  </label>

                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="form-select"
                  >
                    {ITEM_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row form-row-3">
                <div className="form-group">
                  <label className="form-label" htmlFor="brandModel">
                    Brand / Model
                    <span className="form-label-optional">(Optional)</span>
                  </label>

                  <input
                    id="brandModel"
                    name="brandModel"
                    type="text"
                    value={formData.brandModel}
                    onChange={handleChange}
                    placeholder="e.g. HP Pavilion 14"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="condition">
                    Condition *
                  </label>

                  <select
                    id="condition"
                    name="condition"
                    value={formData.condition}
                    onChange={handleChange}
                    className="form-select"
                  >
                    <option value="Non-functional / For Scrap">
                      Non-functional / For Scrap
                    </option>
                    <option value="Powers on / Partially Working">
                      Powers on / Partially Working
                    </option>
                    <option value="Fully Functional / Cosmetic Wear">
                      Fully Functional / Cosmetic Wear
                    </option>
                    <option value="Untested Hardware / Old Parts">
                      Untested Hardware / Old Parts
                    </option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="quantity">
                    Quantity *
                  </label>

                  <input
                    id="quantity"
                    name="quantity"
                    type="number"
                    min="1"
                    max="50"
                    value={formData.quantity}
                    onChange={handleChange}
                    className={`form-input ${
                      errors.quantity ? "input-error" : ""
                    }`}
                  />

                  {errors.quantity && (
                    <span className="form-error-msg">{errors.quantity}</span>
                  )}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="estimatedWeight">
                    Estimated Total Weight (kg)
                    <span className="form-label-optional">(Optional)</span>
                  </label>

                  <input
                    id="estimatedWeight"
                    name="estimatedWeight"
                    type="text"
                    value={formData.estimatedWeight}
                    onChange={handleChange}
                    placeholder="e.g. 2.5 kg"
                    className="form-input"
                  />
                </div>
              </div>

              <div className="step-buttons step-buttons-next">
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn btn-primary btn-lg"
                >
                  Next →
                </button>
              </div>
            </>
          )}

          {/* STEP 2: CONTACT DETAILS */}
          {currentStep === 1 && (
            <>
              <div className="form-section-title">
                <UserCheck size={20} />
                <span>2. Contact Details</span>
              </div>

              <div className="form-row form-row-3">
                <div className="form-group">
                  <label className="form-label" htmlFor="fullName">
                    Full Name *
                  </label>

                  <input
                    id="fullName"
                    name="fullName"
                    autoComplete="name"
                    type="text"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="e.g. Arun Sharma"
                    className={`form-input ${
                      errors.fullName ? "input-error" : ""
                    }`}
                  />

                  {errors.fullName && (
                    <span className="form-error-msg">
                      <AlertCircle size={12} />
                      {errors.fullName}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="phone">
                    Phone Number (India) *
                  </label>

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    className={`form-input ${
                      errors.phone ? "input-error" : ""
                    }`}
                  />

                  {errors.phone && (
                    <span className="form-error-msg">
                      <AlertCircle size={12} />
                      {errors.phone}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="email">
                    Email Address *
                  </label>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className={`form-input ${
                      errors.email ? "input-error" : ""
                    }`}
                  />

                  {errors.email && (
                    <span className="form-error-msg">
                      <AlertCircle size={12} />
                      {errors.email}
                    </span>
                  )}
                </div>
              </div>

              <div className="step-buttons">
                <button
                  type="button"
                  onClick={handlePrevious}
                  className="btn btn-outline btn-lg"
                >
                  ← Back
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="btn btn-primary btn-lg"
                >
                  Next →
                </button>
              </div>
            </>
          )}

          {/* STEP 3: PICKUP ADDRESS */}
          {currentStep === 2 && (
            <>
              <div className="form-section-title">
                <MapPin size={20} />
                <span>3. Doorstep Pickup Address</span>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="address">
                    Street Address / House No. *
                  </label>

                  <input
                    id="address"
                    name="address"
                    autoComplete="street-address"
                    type="text"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="e.g. Flat 302, Green residency, 4th Cross"
                    className={`form-input ${
                      errors.address ? "input-error" : ""
                    }`}
                  />

                  {errors.address && (
                    <span className="form-error-msg">
                      <AlertCircle size={12} />
                      {errors.address}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-row form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="city">
                    City *
                  </label>

                  <input
                    id="city"
                    name="city"
                    type="text"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="e.g. Bengaluru"
                    className={`form-input ${errors.city ? "input-error" : ""}`}
                  />

                  {errors.city && (
                    <span className="form-error-msg">{errors.city}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="pincode">
                    PIN Code (6 digits) *
                  </label>

                  <input
                    id="pincode"
                    name="pincode"
                    type="text"
                    maxLength={6}
                    inputMode="numeric"
                    autoComplete="postal-code"
                    value={formData.pincode}
                    onChange={handleChange}
                    placeholder="e.g. 560038"
                    className={`form-input ${
                      errors.pincode ? "input-error" : ""
                    }`}
                  />

                  {errors.pincode && (
                    <span className="form-error-msg">
                      <AlertCircle size={12} />
                      {errors.pincode}
                    </span>
                  )}
                </div>
              </div>

              <div className="step-buttons">
                <button
                  type="button"
                  onClick={handlePrevious}
                  className="btn btn-outline btn-lg"
                >
                  ← Back
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="btn btn-primary btn-lg"
                >
                  Next →
                </button>
              </div>
            </>
          )}

          {/* STEP 4: SCHEDULE PICKUP */}
          {currentStep === 3 && (
            <>
              <div className="form-section-title">
                <Calendar size={20} />
                <span>4. Preferred Date & Window</span>
              </div>

              <div className="form-row form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="preferredDate">
                    Pickup Date *
                  </label>

                  <input
                    id="preferredDate"
                    name="preferredDate"
                    type="date"
                    min={getMinDateString(0)}
                    value={formData.preferredDate}
                    onChange={handleChange}
                    className={`form-input ${
                      errors.preferredDate ? "input-error" : ""
                    }`}
                  />

                  {errors.preferredDate && (
                    <span className="form-error-msg">
                      {errors.preferredDate}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="timeSlot">
                    Time Slot *
                  </label>

                  <select
                    id="timeSlot"
                    name="timeSlot"
                    value={formData.timeSlot}
                    onChange={handleChange}
                    className="form-select"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="instructions">
                    Special Gate / Parking Instructions
                    <span className="form-label-optional">(Optional)</span>
                  </label>

                  <textarea
                    id="instructions"
                    name="instructions"
                    rows={2}
                    value={formData.instructions}
                    onChange={handleChange}
                    placeholder="e.g. Ring apartment bell 402; security guard requires gate pass entry."
                    className="form-textarea"
                  />
                </div>
              </div>

              <div className="step-buttons step-buttons-final">
                <button
                  type="button"
                  onClick={handlePrevious}
                  className="btn btn-outline btn-lg"
                  disabled={isSubmitting}
                >
                  ← Back
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn btn-primary btn-lg"
                >
                  <Truck size={20} />
                  <span>
                    {isSubmitting
                      ? "Submitting Pickup Request..."
                      : "Confirm & Schedule Pickup"}
                  </span>
                </button>
              </div>

              {submitError && (
                <p className="form-error-msg">{submitError}</p>
              )}

              <p
                style={{
                  textAlign: "center",
                  fontSize: "0.775rem",
                  color: "var(--color-text-muted)",
                  marginTop: "0.75rem",
                }}
              >
                Your pickup request will be submitted securely to EcoLoop.
                A successful submission will generate a pickup tracking ID.
              </p>
            </>
          )}
        </form>

        {/* SIDEBAR SUMMARY */}
        <aside className="pickup-summary-sidebar">
          <div className="summary-sticky-card">
            <div className="summary-title">
              <FileText size={18} />
              <span>Booking Summary</span>
            </div>

            <div className="summary-detail-row">
              <span className="summary-label">Item:</span>
              <span className="summary-val">
                {formData.itemName || "Not specified"}
              </span>
            </div>

            <div className="summary-detail-row">
              <span className="summary-label">Category:</span>
              <span className="summary-val">{formData.category}</span>
            </div>

            <div className="summary-detail-row">
              <span className="summary-label">Quantity:</span>
              <span className="summary-val">{formData.quantity} unit(s)</span>
            </div>

            <div className="summary-detail-row">
              <span className="summary-label">Condition:</span>
              <span className="summary-val" style={{ fontSize: "0.8rem" }}>
                {formData.condition}
              </span>
            </div>

            <div className="summary-detail-row">
              <span className="summary-label">Date:</span>
              <span className="summary-val">
                {formatDate(formData.preferredDate)}
              </span>
            </div>

            <div className="summary-detail-row">
              <span className="summary-label">Slot:</span>
              <span className="summary-val" style={{ fontSize: "0.8rem" }}>
                {formData.timeSlot}
              </span>
            </div>

            <div className="summary-detail-row">
              <span className="summary-label">Location:</span>
              <span className="summary-val">
                {formData.city || "Bengaluru"}
              </span>
            </div>

            <div
              style={{
                marginTop: "1.5rem",
                padding: "1rem",
                backgroundColor: "var(--color-primary-light)",
                borderRadius: "var(--radius-md)",
                fontSize: "0.8rem",
                color: "var(--color-dark)",
              }}
            >
              <strong>Before Dispatch:</strong> Please complete the steps in our{" "}
              <strong>Data Safety Guide</strong> to unlink your accounts and
              preserve your privacy.
            </div>
          </div>
        </aside>
      </div>
    </PageContainer>
  );
}