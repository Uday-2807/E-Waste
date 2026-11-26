import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Recycle,
  Truck,
  Plus,
  CheckCircle,
  FileCheck2,
  AlertCircle,
  Clock,
  Layers,
  ArrowRight,
  ShieldCheck,
  Package
} from "lucide-react";
import PageContainer from "../components/PageContainer";
import SectionHeading from "../components/SectionHeading";
import StatusBadge from "../components/StatusBadge";
import Modal from "../components/Modal";
import { useAuth } from "../hooks/useAuth";
import { getAllPickups, updatePickupStatus } from "../services/pickupService";
import { addNewComponent } from "../services/marketplaceService";
import { issueCertificate } from "../services/certificateService";
import { formatDate } from "../utils/formatDate";
import { formatINR } from "../utils/formatCurrency";
import { CATEGORIES } from "../data/sampleComponents";
import "../styles/dashboard.css";

export default function RecyclerDashboard() {
  const { user } = useAuth();
  const [pickups, setPickups] = useState([]);
  const [statusNotification, setStatusNotification] = useState(null);

  // Listing Modal State
  const [isListingModalOpen, setIsListingModalOpen] = useState(false);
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

  const loadData = () => {
    setPickups(getAllPickups());
  };

  useEffect(() => {
    loadData();
  }, []);

  // Update Status handler
  const handleStatusChange = (pickupId, nextStatus) => {
    let extra = {
      recyclerName: user?.organization || "Karnataka State E-Waste Authorized Processor #04",
      notes: `Updated status to ${nextStatus} by recycler technician.`
    };

    // If marking as Verified, also simulate auto-issuing an e-waste certificate!
    if (nextStatus === "Verified") {
      const p = pickups.find((item) => item.id === pickupId);
      if (p && !p.certificateId) {
        const cert = issueCertificate(p.id, {
          customerName: p.fullName,
          itemName: p.itemName,
          category: p.category,
          recyclerName: extra.recyclerName
        });
        extra.certificateId = cert.id;
      }
    }

    updatePickupStatus(pickupId, nextStatus, extra);
    loadData();
    setStatusNotification(`Pickup ${pickupId} updated to "${nextStatus}".`);
    setTimeout(() => setStatusNotification(null), 3500);
  };

  // Submit new salvaged component listing
  const handleCreateListing = (e) => {
    e.preventDefault();
    const parsedPrice = Number(newComponentForm.price);
    const parsedQuantity = Number(newComponentForm.quantity);
    if (
      !newComponentForm.name.trim() ||
      !newComponentForm.description.trim() ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 10 ||
      !Number.isFinite(parsedQuantity) ||
      parsedQuantity < 1 ||
      parsedQuantity > 100
    ) {
      return;
    }

    addNewComponent({
      ...newComponentForm,
      sellerName: user?.name || "GreenTech Salvage Hub",
      price: parsedPrice,
      quantity: parsedQuantity
    });

    setIsListingModalOpen(false);
    setStatusNotification(`New component "${newComponentForm.name}" added to circular marketplace!`);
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
    setTimeout(() => setStatusNotification(null), 4000);
  };

  return (
    <PageContainer>
      {/* Header */}
      <div className="dashboard-header-card" style={{ background: "linear-gradient(135deg, #0e291b 0%, #166534 100%)" }}>
        <div className="dashboard-user-info">
          <div className="dashboard-avatar" style={{ backgroundColor: "#15803D" }}>
            <Recycle size={30} />
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <h1 className="dashboard-name">{user?.name || "GreenTech Processors"}</h1>
              <span className="badge-demo">Recycler Facility</span>
            </div>
            <p className="dashboard-sub">
              License: KSPCB/E-WASTE/2026/AUTH-088 &bull; In-Processing & Salvage Portal
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsListingModalOpen(true)}
          className="btn btn-secondary btn-sm"
          style={{ backgroundColor: "#ffffff", color: "#143B26" }}
        >
          <Plus size={16} />
          <span>List Salvaged Component</span>
        </button>
      </div>

      {statusNotification && (
        <div className="card" style={{ backgroundColor: "var(--color-primary-light)", borderColor: "#C8E6CE", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--color-dark)", fontWeight: 600 }}>
          <CheckCircle size={18} style={{ color: "var(--color-primary)" }} />
          <span>{statusNotification}</span>
        </div>
      )}

      {/* Recycler Intake & Pickup Verification Table */}
      <div className="dashboard-card">
        <div className="dashboard-card-header">
          <h3 className="dashboard-card-title">
            <Truck size={20} style={{ color: "var(--color-primary)" }} />
            <span>Assigned Doorstep E-Waste Batches</span>
          </h3>
          <span className="badge-demo">Live Status Lifecycle Controls</span>
        </div>

        <div className="pickups-table-wrap">
          <table className="pickups-table">
            <thead>
              <tr>
                <th>Batch / Pickup ID</th>
                <th>Contributor & Device</th>
                <th>Location</th>
                <th>Current Status</th>
                <th style={{ textAlign: "right" }}>Recycler Action</th>
              </tr>
            </thead>
            <tbody>
              {pickups.map((p) => (
                <tr key={p.id}>
                  <td>
                    <span style={{ fontWeight: 700, color: "var(--color-primary)", fontFamily: "monospace" }}>
                      {p.id}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 700, color: "var(--color-dark)" }}>{p.itemName}</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)" }}>
                      {p.fullName} &bull; {p.category} ({p.condition})
                    </div>
                  </td>
                  <td>{p.city} - {p.pincode}</td>
                  <td><StatusBadge status={p.status} /></td>
                  <td style={{ textAlign: "right" }}>
                    <div style={{ display: "inline-flex", gap: "0.4rem", flexWrap: "wrap", justifyContent: "flex-end" }}>
                      {p.status === "Requested" && (
                        <button
                          onClick={() => handleStatusChange(p.id, "Scheduled")}
                          className="btn btn-primary btn-sm"
                        >
                          Dispatch Logistics
                        </button>
                      )}
                      {p.status === "Scheduled" && (
                        <button
                          onClick={() => handleStatusChange(p.id, "Collected")}
                          className="btn btn-primary btn-sm"
                        >
                          Confirm In-Intake
                        </button>
                      )}
                      {p.status === "Collected" && (
                        <button
                          onClick={() => handleStatusChange(p.id, "Verified")}
                          className="btn btn-secondary btn-sm"
                          style={{ backgroundColor: "#DCFCE7", color: "#166534" }}
                        >
                          <ShieldCheck size={14} />
                          <span>Audit & Issue Cert</span>
                        </button>
                      )}
                      {p.status === "Verified" && (
                        <span style={{ fontSize: "0.75rem", color: "var(--color-primary)", fontWeight: 700 }}>
                          ✓ Certificate Issued
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Listing Modal */}
      <Modal
        isOpen={isListingModalOpen}
        onClose={() => setIsListingModalOpen(false)}
        title="List Salvaged Hardware on Marketplace"
        maxWidth="600px"
        footer={
          <>
            <button type="button" onClick={() => setIsListingModalOpen(false)} className="btn btn-outline btn-sm">
              Cancel
            </button>
            <button type="submit" form="listing-form" className="btn btn-primary btn-sm">
              Publish Listing
            </button>
          </>
        }
      >
        <form id="listing-form" onSubmit={handleCreateListing} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div className="form-group">
            <label className="form-label">Component Name *</label>
            <input
              type="text"
              required
              value={newComponentForm.name}
              onChange={(e) => setNewComponentForm({ ...newComponentForm, name: e.target.value })}
              placeholder="e.g. Kingston 16GB DDR4 3200MHz RAM"
              className="form-input"
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                value={newComponentForm.category}
                onChange={(e) => setNewComponentForm({ ...newComponentForm, category: e.target.value })}
                className="form-select"
              >
                {CATEGORIES.filter((c) => c !== "All Categories").map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Price in INR (₹) *</label>
              <input
                type="number"
                required
                min="10"
                value={newComponentForm.price}
                onChange={(e) => setNewComponentForm({ ...newComponentForm, price: e.target.value })}
                placeholder="e.g. 1100"
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description & Origin *</label>
            <textarea
              rows={2}
              required
              value={newComponentForm.description}
              onChange={(e) => setNewComponentForm({ ...newComponentForm, description: e.target.value })}
              placeholder="Harvested from upgraded Dell OptiPlex desktop. Pins cleaned and tested."
              className="form-textarea"
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div className="form-group">
              <label className="form-label">Condition *</label>
              <select
                value={newComponentForm.condition}
                onChange={(e) => setNewComponentForm({ ...newComponentForm, condition: e.target.value })}
                className="form-select"
              >
                <option value="Tested - Grade A">Tested - Grade A</option>
                <option value="Refurbished - Like New">Refurbished - Like New</option>
                <option value="Tested - Good">Tested - Good</option>
                <option value="Cleaned & Polished">Cleaned & Polished</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Quantity Available *</label>
              <input
                type="number"
                min="1"
                max="100"
                value={newComponentForm.quantity}
                onChange={(e) => setNewComponentForm({ ...newComponentForm, quantity: Number(e.target.value) })}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Diagnostic Test Status</label>
            <input
              type="text"
              value={newComponentForm.testStatus}
              onChange={(e) => setNewComponentForm({ ...newComponentForm, testStatus: e.target.value })}
              placeholder="e.g. MemTest86 4 passes 0 errors"
              className="form-input"
            />
          </div>
        </form>
      </Modal>
    </PageContainer>
  );
}

