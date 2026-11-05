import React from "react";

export default function LoadingSpinner({ message = "Loading...", small = false }) {
  return (
    <div className={`loading-wrapper ${small ? "loading-wrapper-sm" : ""}`}>
      <div className={`spinner ${small ? "spinner-sm" : ""}`} />
      {message && <p className="loading-text">{message}</p>}
    </div>
  );
}

