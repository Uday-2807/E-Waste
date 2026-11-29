
import React, { useState, useEffect, useCallback } from "react";
import {
  Recycle,
  Truck,
  Plus,
  CheckCircle,
  ShieldCheck
} from "lucide-react";

import PageContainer from "../components/PageContainer";
import StatusBadge from "../components/StatusBadge";
import Modal from "../components/Modal";

import { useAuth } from "../hooks/useAuth";

import {
  fetchPickupsAsync,
  updatePickupStatus
} from "../services/pickupService";

import { addNewComponent } from "../services/marketplaceService";
import { issueCertificate } from "../services/certificateService";
import { CATEGORIES } from "../data/sampleComponents";

import "../styles/dashboard.css";

export default function RecyclerDashboard() {
  const { user } = useAuth();

  const [pickups, setPickups] = useState([]);
  const [loadingPickups, setLoadingPickups] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const [errorMessage, setErrorMessage] = useState("");
  const [statusNotification, setStatusNotification] = useState("");

  const [isListingModalOpen, setIsListingModalOpen] = useState(false);
  const [listingLoading, setListingLoading] = useState(false);

  const [newComponentForm, setNewComponentForm] = useState({
    name: "",
    category: "Memory & RAM",
    description: "",
    price: "",
    condition: "Tested - Grade A",
    quantity: 1,
    testStatus: "Passed functional and continuous voltage diagnostics",
    safetyNotes: "Standard ESD precautions apply."
  });

  // Load pickup records from Supabase
  const loadData = useCallback(async () => {
    try {
      setLoadingPickups(true);
      setErrorMessage("");

      const data = await fetchPickupsAsync();

      setPickups(data || []);
    } catch (error) {
      console.error("Recycler pickup loading failed:", error);

      setErrorMessage(
        error.message || "Unable to load pickup requests."
      );
    } finally {
      setLoadingPickups(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Update pickup status and generate certificate when verified
  const handleStatusChange = async (pickup, nextStatus) => {
    const pickupId = pickup.id;
    let certificateErrorMessage = "";

    try {
      setActionLoadingId(pickupId);
      setErrorMessage("");
      setStatusNotification("");

      const extraDetails = {
        recyclerName:
          user?.organization ||
          user?.name ||
          "Authorized Recycler",
        notes: `Status updated to ${nextStatus} by recycler.`
      };

      // First update the pickup status in Supabase
      await updatePickupStatus(
        pickupId,
        nextStatus,
        extraDetails
      );

      // Generate a certificate only after successful verification
      if (nextStatus === "Verified") {
        try {
          const certificate = await issueCertificate(pickupId, {
            customerName: pickup.fullName,
            itemName: pickup.itemName,
            category: pickup.category,
            recyclerName:
              user?.organization ||
              user?.name ||
              "Authorized Recycler"
          });

          setStatusNotification(
            `Pickup verified successfully. Certificate ${certificate.id} saved to Supabase.`
          );
        } catch (certificateError) {
          console.error(
            "Certificate generation failed:",
            certificateError
          );

          certificateErrorMessage =
            `Pickup was verified, but certificate generation failed: ${certificateError.message}`;

          setStatusNotification(
            `Pickup ${pickupId} successfully verified.`
          );
        }
      } else {
        setStatusNotification(
          `Pickup ${pickupId} successfully updated to ${nextStatus}.`
        );
      }

      // Refresh pickup records
      await loadData();

      // loadData clears previous errors, so show certificate error afterward
      if (certificateErrorMessage) {
        setErrorMessage(certificateErrorMessage);
      }

      setTimeout(() => {
        setStatusNotification("");
      }, 6000);

    } catch (error) {
      console.error("Pickup status update failed:", error);

      setErrorMessage(
        error.message || "Unable to update pickup status."
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  // Reset component listing form
  const resetListingForm = () => {
    setNewComponentForm({
      name: "",
      category: "Memory & RAM",
      description: "",
      price: "",
      condition: "Tested - Grade A",
      quantity: 1,
      testStatus: "Passed functional and continuous voltage diagnostics",
      safetyNotes: "Standard ESD precautions apply."
    });
  };

  // Create marketplace component listing
  const handleCreateListing = async (e) => {
    e?.preventDefault();

    if (
      !newComponentForm.name.trim() ||
      !newComponentForm.price ||
      !newComponentForm.description.trim()
    ) {
      setErrorMessage("Complete all required component details.");
      return;
    }

    try {
      setListingLoading(true);
      setErrorMessage("");

      await addNewComponent({
        ...newComponentForm,
        sellerName: user?.name || "Recycler",
        price: Number(newComponentForm.price),
        quantity: Number(newComponentForm.quantity)
      });

      setIsListingModalOpen(false);

      setStatusNotification(
        `Component "${newComponentForm.name}" listing submitted.`
      );

      resetListingForm();

      setTimeout(() => {
        setStatusNotification("");
      }, 4000);

    } catch (error) {
      console.error("Component listing failed:", error);

      setErrorMessage(
        error.message || "Unable to create component listing."
      );
    } finally {
      setListingLoading(false);
    }
  };

  // Determine the next available pickup action
  const getNextAction = (pickup) => {
    if (pickup.status === "Requested") {
      return {
        label: "Dispatch Logistics",
        nextStatus: "Scheduled"
      };
    }

    if (pickup.status === "Scheduled") {
      return {
        label: "Confirm In-Intake",
        nextStatus: "Collected"
      };
    }

    if (pickup.status === "Collected") {
      return {
        label: "Verify & Complete",
        nextStatus: "Verified"
      };
    }

    return null;
  };

  return (
    <PageContainer>

      {/* Recycler Header */}
      <div
        className="dashboard-header-card"
        style={{
          background:
            "linear-gradient(135deg, #0e291b 0%, #166534 100%)"
        }}
      >
        <div className="dashboard-user-info">

          <div
            className="dashboard-avatar"
            style={{ backgroundColor: "#15803D" }}
          >
            <Recycle size={30} />
          </div>

          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                flexWrap: "wrap"
              }}
            >
              <h1 className="dashboard-name">
                {user?.name || "Recycler Facility"}
              </h1>

              <span className="badge-demo">
                Recycler Facility
              </span>
            </div>

            <p className="dashboard-sub">
              {user?.organization || "Authorized Recycler Portal"}
              {" • "}E-Waste Collection & Processing
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsListingModalOpen(true)}
          className="btn btn-secondary btn-sm"
          style={{
            backgroundColor: "#ffffff",
            color: "#143B26"
          }}
        >
          <Plus size={16} />
          <span>List Salvaged Component</span>
        </button>
      </div>

      {/* Notifications */}
      {statusNotification && (
        <div
          className="card"
          style={{
            backgroundColor: "var(--color-primary-light)",
            borderColor: "#C8E6CE",
            marginBottom: "1.5rem",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            color: "var(--color-dark)",
            fontWeight: 600
          }}
        >
          <CheckCircle
            size={18}
            style={{ color: "var(--color-primary)" }}
          />
          <span>{statusNotification}</span>
        </div>
      )}

      {errorMessage && (
        <div
          className="card"
          style={{
            color: "#B91C1C",
            borderColor: "#FECACA",
            marginBottom: "1.5rem"
          }}
        >
          {errorMessage}
        </div>
      )}

      {/* Pickup Dashboard */}
      <div className="dashboard-card">

        <div className="dashboard-card-header">
          <h3 className="dashboard-card-title">
            <Truck
              size={20}
              style={{ color: "var(--color-primary)" }}
            />
            <span>Assigned Doorstep E-Waste Batches</span>
          </h3>

          <button
            className="btn btn-outline btn-sm"
            onClick={loadData}
            disabled={loadingPickups}
          >
            Refresh
          </button>
        </div>

        <div className="pickups-table-wrap">

          <table className="pickups-table">

            <thead>
              <tr>
                <th>Batch / Pickup ID</th>
                <th>Contributor & Device</th>
                <th>Location</th>
                <th>Current Status</th>
                <th style={{ textAlign: "right" }}>
                  Recycler Action
                </th>
              </tr>
            </thead>

            <tbody>

              {loadingPickups && (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center" }}>
                    Loading pickup requests from Supabase...
                  </td>
                </tr>
              )}

              {!loadingPickups && pickups.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center" }}>
                    No pickup requests available.
                  </td>
                </tr>
              )}

              {!loadingPickups && pickups.map((pickup) => {
                const nextAction = getNextAction(pickup);
                const isUpdating =
                  actionLoadingId === pickup.id;

                return (
                  <tr key={pickup.id}>

                    <td>
                      <span
                        style={{
                          fontWeight: 700,
                          color: "var(--color-primary)",
                          fontFamily: "monospace"
                        }}
                      >
                        {pickup.id}
                      </span>
                    </td>

                    <td>
                      <div
                        style={{
                          fontWeight: 700,
                          color: "var(--color-dark)"
                        }}
                      >
                        {pickup.itemName}
                      </div>

                      <div
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--color-text-secondary)"
                        }}
                      >
                        {pickup.fullName}
                        {" • "}
                        {pickup.category}
                        {" ("}
                        {pickup.condition}
                        {")"}
                      </div>
                    </td>

                    <td>
                      {pickup.city} - {pickup.pincode}
                    </td>

                    <td>
                      <StatusBadge status={pickup.status} />
                    </td>

                    <td style={{ textAlign: "right" }}>

                      {nextAction ? (
                        <button
                          onClick={() =>
                            handleStatusChange(
                              pickup,
                              nextAction.nextStatus
                            )
                          }
                          className="btn btn-primary btn-sm"
                          disabled={isUpdating}
                        >
                          {isUpdating
                            ? "Updating..."
                            : nextAction.label}
                        </button>
                      ) : pickup.status === "Verified" ? (
                        <span
                          style={{
                            fontSize: "0.8rem",
                            color: "var(--color-primary)",
                            fontWeight: 700
                          }}
                        >
                          <ShieldCheck
                            size={15}
                            style={{
                              display: "inline",
                              verticalAlign: "middle"
                            }}
                          />
                          {" "}Verified
                        </span>
                      ) : (
                        <span>
                          No action available
                        </span>
                      )}

                    </td>
                  </tr>
                );
              })}

            </tbody>
          </table>
        </div>
      </div>

      {/* Marketplace Listing Modal */}
      <Modal
        isOpen={isListingModalOpen}
        onClose={() => setIsListingModalOpen(false)}
        title="List Salvaged Hardware on Marketplace"
        maxWidth="600px"
        footer={
          <>
            <button
              onClick={() => setIsListingModalOpen(false)}
              className="btn btn-outline btn-sm"
              disabled={listingLoading}
            >
              Cancel
            </button>

            <button
              type="submit"
              form="component-listing-form"
              className="btn btn-primary btn-sm"
              disabled={listingLoading}
            >
              {listingLoading ? "Publishing..." : "Publish Listing"}
            </button>
          </>
        }
      >

        <form
          id="component-listing-form"
          onSubmit={handleCreateListing}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "1rem"
          }}
        >

          <div className="form-group">
            <label className="form-label">
              Component Name *
            </label>

            <input
              type="text"
              required
              value={newComponentForm.name}
              onChange={(e) =>
                setNewComponentForm({
                  ...newComponentForm,
                  name: e.target.value
                })
              }
              placeholder="e.g. Kingston 16GB DDR4 RAM"
              className="form-input"
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "1rem"
            }}
          >

            <div className="form-group">
              <label className="form-label">
                Category *
              </label>

              <select
                value={newComponentForm.category}
                onChange={(e) =>
                  setNewComponentForm({
                    ...newComponentForm,
                    category: e.target.value
                  })
                }
                className="form-select"
              >
                {CATEGORIES
                  .filter((category) => category !== "All Categories")
                  .map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">
                Price in INR (₹) *
              </label>

              <input
                type="number"
                required
                min="10"
                value={newComponentForm.price}
                onChange={(e) =>
                  setNewComponentForm({
                    ...newComponentForm,
                    price: e.target.value
                  })
                }
                placeholder="e.g. 1100"
                className="form-input"
              />
            </div>

          </div>

          <div className="form-group">
            <label className="form-label">
              Description & Origin *
            </label>

            <textarea
              rows={3}
              required
              value={newComponentForm.description}
              onChange={(e) =>
                setNewComponentForm({
                  ...newComponentForm,
                  description: e.target.value
                })
              }
              placeholder="Describe the salvaged component and its origin."
              className="form-textarea"
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "1rem"
            }}
          >

            <div className="form-group">
              <label className="form-label">
                Condition *
              </label>

              <select
                value={newComponentForm.condition}
                onChange={(e) =>
                  setNewComponentForm({
                    ...newComponentForm,
                    condition: e.target.value
                  })
                }
                className="form-select"
              >
                <option value="Tested - Grade A">
                  Tested - Grade A
                </option>
                <option value="Refurbished - Like New">
                  Refurbished - Like New
                </option>
                <option value="Tested - Good">
                  Tested - Good
                </option>
                <option value="Cleaned & Polished">
                  Cleaned & Polished
                </option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">
                Quantity Available *
              </label>

              <input
                type="number"
                min="1"
                max="100"
                required
                value={newComponentForm.quantity}
                onChange={(e) =>
                  setNewComponentForm({
                    ...newComponentForm,
                    quantity: Number(e.target.value)
                  })
                }
                className="form-input"
              />
            </div>

          </div>

          <div className="form-group">
            <label className="form-label">
              Diagnostic Test Status
            </label>

            <input
              type="text"
              value={newComponentForm.testStatus}
              onChange={(e) =>
                setNewComponentForm({
                  ...newComponentForm,
                  testStatus: e.target.value
                })
              }
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Safety Notes
            </label>

            <textarea
              rows={2}
              value={newComponentForm.safetyNotes}
              onChange={(e) =>
                setNewComponentForm({
                  ...newComponentForm,
                  safetyNotes: e.target.value
                })
              }
              className="form-textarea"
            />
          </div>

        </form>
      </Modal>

    </PageContainer>
  );
}
