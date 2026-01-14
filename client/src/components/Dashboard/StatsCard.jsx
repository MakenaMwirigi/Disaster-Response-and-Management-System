import React from 'react';

const StatsCard = ({ value, label, icon }) => {
  return (
    <div className="stats-card">
      <div className="stat-icon">{icon}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
};

export default StatsCard;