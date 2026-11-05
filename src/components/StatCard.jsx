import React from "react";

export default function StatCard({ icon: Icon, value, label, note = "Illustrative demo metric" }) {
  return (
    <div className="stat-card">
      {Icon && (
        <div className="stat-icon">
          <Icon size={28} strokeWidth={2} />
        </div>
      )}
      <div className="stat-content">
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {note && <div className="stat-note">{note}</div>}
      </div>
    </div>
  );
}

