import React from "react";

export default function PageContainer({ children, className = "", compact = false }) {
  return (
    <main className={`page-container ${compact ? "page-container-compact" : ""} ${className}`}>
      <div className="container">
        {children}
      </div>
    </main>
  );
}

