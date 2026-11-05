import React from "react";

export default function StatusBadge({ status }) {
  if (!status) return null;

  const normalized = status.toLowerCase();
  let statusClass = "status-requested";

  if (normalized.includes("schedul")) {
    statusClass = "status-scheduled";
  } else if (normalized.includes("collect")) {
    statusClass = "status-collected";
  } else if (normalized.includes("verif") || normalized.includes("issue")) {
    statusClass = "status-verified";
  } else if (normalized.includes("cancel")) {
    statusClass = "status-cancelled";
  } else if (normalized.includes("pending")) {
    statusClass = "status-scheduled";
  }

  return (
    <span className={`status-badge ${statusClass}`}>
      <span className="status-badge-dot" />
      <span>{status}</span>
    </span>
  );
}

