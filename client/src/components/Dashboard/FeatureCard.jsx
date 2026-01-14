import React from 'react';

const FeatureCard = ({ title, description, icon, color }) => {
  return (
    <div className={`card feature-card ${color}`}>
      <div className="p-6">
        <div className="feature-icon">{icon}</div>
        <h3 className="feature-title">{title}</h3>
        <p className="feature-description">{description}</p>
      </div>
    </div>
  );
};

export default FeatureCard;