import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Monitor,
  Laptop,
  Smartphone,
  Tablet,
  HardDrive,
  Check,
  RotateCcw,
  ShieldCheck,
  AlertTriangle,
  Info,
  Truck,
  HelpCircle
} from "lucide-react";
import PageContainer from "../components/PageContainer";
import SectionHeading from "../components/SectionHeading";
import { SANITIZATION_GUIDES } from "../data/sanitizationGuides";
import { getItem, setItem, STORAGE_KEYS } from "../services/storageService";
import "../styles/datawipe.css";

const ICONS = {
  Monitor: Monitor,
  Laptop: Laptop,
  Smartphone: Smartphone,
  Tablet: Tablet,
  HardDrive: HardDrive
};

export default function DataWipe() {
  const [selectedDeviceKey, setSelectedDeviceKey] = useState("windows");
  const [completedSteps, setCompletedSteps] = useState(() => {
    return getItem(STORAGE_KEYS.DATA_WIPE, {});
  });

  const activeGuide = SANITIZATION_GUIDES[selectedDeviceKey];
  const activeCompleted = completedSteps[selectedDeviceKey] || [];

  // Save to localStorage whenever completedSteps changes
  useEffect(() => {
    setItem(STORAGE_KEYS.DATA_WIPE, completedSteps);
  }, [completedSteps]);

  // Toggle step
  const toggleStep = (stepId) => {
    const currentList = completedSteps[selectedDeviceKey] || [];
    let updatedList;
    if (currentList.includes(stepId)) {
      updatedList = currentList.filter((id) => id !== stepId);
    } else {
      updatedList = [...currentList, stepId];
    }

    setCompletedSteps((prev) => ({
      ...prev,
      [selectedDeviceKey]: updatedList
    }));
  };

  // Reset current checklist
  const resetActiveChecklist = () => {
    setCompletedSteps((prev) => ({
      ...prev,
      [selectedDeviceKey]: []
    }));
  };

  // Calculate Progress
  const totalSteps = activeGuide.steps.length;
  const completedCount = activeCompleted.length;
  const progressPercent = Math.round((completedCount / totalSteps) * 100);

  return (
    <PageContainer>
      <SectionHeading
        eyebrow="Educational Data Hygiene"
        title="Interactive Data-Wipe Guidelines"
        subtitle="Safeguard your passwords, personal photos, and sensitive accounts before handing devices over for recycling."
        center
      />

      {/* Safety Notice Banner */}
      <div className="card" style={{ backgroundColor: "#FEF3C7", borderColor: "#FCD34D", marginBottom: "2rem", display: "flex", gap: "1rem", alignItems: "flex-start" }}>
        <AlertTriangle size={24} style={{ color: "#D97706", flexShrink: 0, marginTop: 2 }} />
        <div style={{ fontSize: "0.875rem", color: "#92400E", lineHeight: 1.6 }}>
          <strong>Critical Educational Disclaimer:</strong> Marking items in this checklist signifies
          that steps have been <em>"User marked complete"</em>. This educational guide does not constitute
          an independently certified cryptographic sanitization audit. Solid State Drives (SSDs), conventional spinning hard drives (HDDs),
          and modern smartphones require different erasing standards. For corporate confidentiality, verify whether physical degaussing or mechanical shredding is required.
        </div>
      </div>

      <div className="datawipe-layout">
        {/* Left Sidebar: Device Selection Tabs */}
        <aside className="device-nav-card">
          <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em", padding: "0.25rem 0.5rem 0.5rem" }}>
            Select Hardware
          </div>

          {Object.entries(SANITIZATION_GUIDES).map(([key, guide]) => {
            const IconComponent = ICONS[guide.icon] || Laptop;
            const isSelected = key === selectedDeviceKey;
            const deviceProgress = completedSteps[key]?.length || 0;
            const isAllDone = deviceProgress === guide.steps.length && guide.steps.length > 0;

            return (
              <button
                key={key}
                onClick={() => setSelectedDeviceKey(key)}
                className={`device-tab-btn ${isSelected ? "active" : ""}`}
              >
                <div className="device-tab-icon">
                  <IconComponent size={20} />
                </div>
                <div style={{ flexGrow: 1 }}>
                  <div>{guide.name}</div>
                  <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>
                    {deviceProgress}/{guide.steps.length} steps {isAllDone && "✓"}
                  </div>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Main Content: Active Checklist */}
        <div className="guide-main-card">
          <div className="guide-header">
            <div>
              <h3 className="guide-title">{activeGuide.name}</h3>
              <p className="guide-subtitle">{activeGuide.subtitle}</p>
            </div>
            <button
              onClick={resetActiveChecklist}
              className="btn btn-outline btn-sm"
              title="Reset checklist progress"
            >
              <RotateCcw size={14} />
              <span>Reset Checklist</span>
            </button>
          </div>

          <p style={{ color: "var(--color-text-secondary)", fontSize: "0.95rem", lineHeight: 1.6, marginBottom: "1.25rem" }}>
            {activeGuide.overview}
          </p>

          {/* Progress Bar */}
          <div className="progress-container">
            <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>
          <div className="progress-label-row">
            <span>Progress: {completedCount} of {totalSteps} items</span>
            <span>{progressPercent}% Complete</span>
          </div>

          {/* Storage Technical Callout */}
          <div className="storage-notice-box">
            <div className="notice-title">
              <Info size={16} style={{ color: "var(--color-primary)" }} />
              <span>Storage Technology Note (SSD vs HDD vs Flash)</span>
            </div>
            <div>{activeGuide.storageNotice}</div>
          </div>

          {/* Checklist Items */}
          <div className="checklist-list">
            {activeGuide.steps.map((step, idx) => {
              const isChecked = activeCompleted.includes(step.id);

              return (
                <div
                  key={step.id}
                  className={`checklist-item ${isChecked ? "completed" : ""}`}
                >
                  <button
                    type="button"
                    onClick={() => toggleStep(step.id)}
                    className={`custom-checkbox ${isChecked ? "checked" : ""}`}
                    aria-label={`Mark step ${idx + 1} as completed`}
                  >
                    {isChecked && <Check size={16} strokeWidth={3} />}
                  </button>

                  <div className="step-content">
                    <div className="step-header-row">
                      <span className="step-title-text">
                        {idx + 1}. {step.title}
                      </span>
                      {isChecked && (
                        <span className="step-user-marked">
                          User Marked Complete
                        </span>
                      )}
                    </div>

                    <p className="step-instruction">{step.instruction}</p>

                    {step.verificationTip && (
                      <div className="step-tip">
                        <HelpCircle size={15} style={{ flexShrink: 0, marginTop: 1, color: "var(--color-primary)" }} />
                        <span><strong>Verification Tip:</strong> {step.verificationTip}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Completion Callout */}
          {progressPercent === 100 && (
            <div className="card" style={{ marginTop: "2rem", backgroundColor: "var(--color-primary-light)", borderColor: "#C8E6CE", textAlign: "center", padding: "2rem" }}>
              <div style={{ width: 48, height: 48, borderRadius: "50%", backgroundColor: "var(--color-primary)", color: "#ffffff", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
                <ShieldCheck size={28} />
              </div>
              <h4 style={{ fontSize: "1.25rem", color: "var(--color-dark)", marginBottom: "0.5rem" }}>
                Pre-Disposal Checklist Complete!
              </h4>
              <p style={{ color: "var(--color-text-secondary)", maxWidth: "500px", margin: "0 auto 1.5rem", fontSize: "0.9rem" }}>
                You have addressed primary user data, unlinked cloud synchronization, and decoupled personal accounts.
                Your hardware is now primed for authorized doorstep collection.
              </p>
              <Link to="/pickup" className="btn btn-primary btn-lg">
                <Truck size={18} />
                <span>Ready? Schedule Doorstep Pickup</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </PageContainer>
  );
}

