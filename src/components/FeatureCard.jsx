import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function FeatureCard({ icon: Icon, title, description, linkTo, linkText = "Learn more" }) {
  return (
    <div className="card card-hover feature-card">
      {Icon && (
        <div className="feature-icon-wrapper">
          <Icon size={26} strokeWidth={2.2} />
        </div>
      )}
      <h3 className="feature-title">{title}</h3>
      <p className="feature-description">{description}</p>
      {linkTo && (
        <Link to={linkTo} className="feature-link">
          <span>{linkText}</span>
          <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}

