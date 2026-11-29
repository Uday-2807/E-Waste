
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Truck,
  Plus,
  Calendar,
  Clock,
  MapPin,
  Eye,
  XCircle,
  AlertTriangle,
  CheckCircle2
} from "lucide-react";
import PageContainer from "../components/PageContainer";
import SectionHeading from "../components/SectionHeading";
import StatusBadge from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import { fetchPickupsAsync, cancelPickup } from "../services/pickupService";
import { formatDate } from "../utils/formatDate";
import "../styles/pickup.css";

export default function MyPickups() {
  const [pickups, setPickups] = useState([]);
  const [selectedPickup, setSelectedPickup] = useState(null);
  const [pickupToCancel, setPickupToCancel] = useState(null);
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setActionError("");
      const records = await fetchPickupsAsync();
      setPickups(records);
    } catch (error) {
      setActionError(error.message || "Could not load pickups.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleConfirmCancel = async () => {
    if (!pickupToCancel || cancelling) return;

    try {
      setCancelling(true);
      setActionError("");
      await cancelPickup(pickupToCancel.id);
      setNotification(`Pickup ${pickupToCancel.id} has been cancelled.`);
      setPickupToCancel(null);
      await loadData();
    } catch (error) {
      setActionError(error.message || "Pickup cancellation failed.");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <PageContainer>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem", marginBottom: "2rem" }}>
        <SectionHeading
          eyebrow="Logistics & Dispatch"
          title="My Registered Pickups"
          subtitle="Track the real-time status of your household and college e-waste collection requests."
        />
        <Link to="/pickup" className="btn btn-primary btn-sm">
          <Plus size={16} />
          <span>Book New Pickup</span>
        </Link>
      </div>

      {notification && (
        <div className="card" style={{ backgroundColor: "var(--color-primary-light)", borderColor: "#C8E6CE", marginBottom: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--color-dark)", fontWeight: 600 }}>
            <CheckCircle2 size={18} style={{ color: "var(--color-primary)" }} />
            <span>{notification}</span>
          </div>
          <button onClick={() => setNotification(null)} className="btn btn-sm btn-outline">Dismiss</button>
        </div>
      )}

      {actionError && (
        <div className="card" role="alert" style={{ marginBottom: "1rem", color: "var(--color-error)" }}>
          {actionError}
        </div>
      )}

      {loading ? (
        <p>Loading your pickups...</p>
      ) : pickups.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="No pickups scheduled yet"
          description="You haven't requested any e-waste collections so far. Schedule a pickup or use our AI Scanner to start."
          actionText="Schedule a Pickup"
          actionLink="/pickup"
        />
      ) : (
        <div className="pickups-table-wrap">
          <table className="pickups-table">
            <thead>
              <tr>
                <th>Pickup ID</th>
                <th>Device & Category</th>
                <th>Requested Date</th>
                <th>Time Window</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pickups.map((p) => {
                const canBeCancelled =
                  p.status === "Requested" || p.status === "Scheduled";

                return (
                  <tr key={p.id}>
                    <td>
                      <span style={{ fontWeight: 700, color: "var(--color-primary)", fontFamily: "monospace" }}>
                        {p.id}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700, color: "var(--color-dark)" }}>{p.itemName}</div>
                      <div style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)" }}>
                        {p.category} &bull; Qty: {p.quantity}
                      </div>
                    </td>
                    <td>{formatDate(p.preferredDate)}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", fontSize: "0.85rem" }}>
                        <Clock size={14} style={{ color: "var(--color-text-muted)" }} />
                        <span>{p.timeSlot}</span>
                      </div>
                    </td>
                    <td><StatusBadge status={p.status} /></td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: "0.5rem" }}>
                        <button
                          onClick={() => setSelectedPickup(p)}
                          className="btn btn-outline btn-sm"
                          title="View Details"
                        >
                          <Eye size={14} />
                          <span>Details</span>
                        </button>

                        {canBeCancelled && (
                          <button
                            onClick={() => setPickupToCancel(p)}
                            className="btn btn-danger btn-sm"
                            title="Cancel Pickup"
                          >
                            <XCircle size={14} />
                            <span>Cancel</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={!!selectedPickup}
        onClose={() => setSelectedPickup(null)}
        title={selectedPickup ? `Pickup Details: ${selectedPickup.id}` : "Pickup Details"}
        footer={
          <div style={{ display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center" }}>
            {selectedPickup?.certificateId ? (
              <Link to={`/certificates/${selectedPickup.certificateId}`} className="btn btn-secondary btn-sm">
                View Issued Certificate
              </Link>
            ) : <span />}
            <button onClick={() => setSelectedPickup(null)} className="btn btn-outline btn-sm">
              Close
            </button>
          </div>
        }
      >
        {selectedPickup && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
              <div>
                <h4 style={{ fontSize: "1.1rem", color: "var(--color-dark)" }}>{selectedPickup.itemName}</h4>
                <span style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>{selectedPickup.category}</span>
              </div>
              <StatusBadge status={selectedPickup.status} />
            </div>

            <div className="card" style={{ padding: "1rem", backgroundColor: "var(--color-bg)", marginBottom: "1rem", fontSize: "0.875rem" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div>
                  <span style={{ color: "var(--color-text-muted)", display: "block" }}>Brand / Model</span>
                  <strong>{selectedPickup.brandModel || "Unspecified"}</strong>
                </div>
                <div>
                  <span style={{ color: "var(--color-text-muted)", display: "block" }}>Condition</span>
                  <strong>{selectedPickup.condition}</strong>
                </div>
                <div>
                  <span style={{ color: "var(--color-text-muted)", display: "block" }}>Quantity</span>
                  <strong>{selectedPickup.quantity} unit(s)</strong>
                </div>
                <div>
                  <span style={{ color: "var(--color-text-muted)", display: "block" }}>Est. Weight</span>
                  <strong>{selectedPickup.estimatedWeight}</strong>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: "1rem", fontSize: "0.875rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontWeight: 700, color: "var(--color-dark)", marginBottom: "0.3rem" }}>
                <MapPin size={16} style={{ color: "var(--color-primary)" }} />
                <span>Pickup Address</span>
              </div>
              <p style={{ margin: 0, color: "var(--color-text-secondary)" }}>
                {selectedPickup.fullName} ({selectedPickup.phone})<br />
                {selectedPickup.address}, {selectedPickup.city} - {selectedPickup.pincode}
              </p>
            </div>

            <div style={{ marginBottom: "1rem", fontSize: "0.875rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontWeight: 700, color: "var(--color-dark)", marginBottom: "0.3rem" }}>
                <Calendar size={16} style={{ color: "var(--color-primary)" }} />
                <span>Logistics Slot</span>
              </div>
              <p style={{ margin: 0, color: "var(--color-text-secondary)" }}>
                {formatDate(selectedPickup.preferredDate)} &bull; {selectedPickup.timeSlot}
              </p>
            </div>

            {selectedPickup.recyclerName && (
              <div style={{ padding: "0.85rem", backgroundColor: "var(--color-primary-light)", borderRadius: "var(--radius-md)", fontSize: "0.85rem", color: "var(--color-dark)" }}>
                <strong>Assigned Processor:</strong> {selectedPickup.recyclerName}
                {selectedPickup.notes && (
                  <div style={{ marginTop: "0.35rem", color: "var(--color-text-secondary)", fontSize: "0.8rem" }}>
                    <em>Notes: {selectedPickup.notes}</em>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={!!pickupToCancel}
        onClose={() => !cancelling && setPickupToCancel(null)}
        title="Confirm Pickup Cancellation"
        footer={
          <>
            <button
              onClick={() => setPickupToCancel(null)}
              className="btn btn-outline btn-sm"
              disabled={cancelling}
            >
              Keep Pickup
            </button>
            <button
              onClick={handleConfirmCancel}
              className="btn btn-danger btn-sm"
              disabled={cancelling}
            >
              {cancelling ? "Cancelling..." : "Yes, Cancel Pickup"}
            </button>
          </>
        }
      >
        {pickupToCancel && (
          <div>
            <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem", marginBottom: "1rem" }}>
              <div style={{ width: 44, height: 44, borderRadius: "50%", backgroundColor: "#FEE2E2", color: "var(--color-error)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <AlertTriangle size={24} />
              </div>
              <div>
                <p style={{ color: "var(--color-dark)", fontWeight: 700, marginBottom: "0.25rem" }}>
                  Are you sure you want to cancel {pickupToCancel.id}?
                </p>
                <p style={{ color: "var(--color-text-secondary)", fontSize: "0.875rem", margin: 0 }}>
                  This request for <strong>{pickupToCancel.itemName}</strong> will be marked as Cancelled.
                  This action cannot be undone, but you can schedule a new pickup anytime.
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </PageContainer>
  );
}
