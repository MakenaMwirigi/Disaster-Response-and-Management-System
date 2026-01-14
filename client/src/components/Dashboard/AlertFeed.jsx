import React, { useState } from 'react';

const AlertFeed = ({ alerts, onCreateAlert, disasters }) => {
  console.log('✅ AlertFeed rendered with:', { alerts, disasters });

  const [newAlert, setNewAlert] = useState({
    type: 'WARNING',
    message: '',
    disasterId: disasters[0]?.id || ''
  });

  const alertTypeColors = {
    WARNING: 'alert-warning',
    ALERT: 'alert-danger',
    UPDATE: 'alert-info',
    ALL_CLEAR: 'alert-success'
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newAlert.message || !newAlert.disasterId) return;

    try {
      await onCreateAlert(newAlert);
      setNewAlert({
        type: 'WARNING',
        message: '',
        disasterId: disasters[0]?.id || ''
      });
    } catch (error) {
      console.error('Failed to create alert:', error);
    }
  };

  // 🔁 Auto-sort alerts by newest first
  const sortedAlerts = [...alerts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div className="alert-feed">
      <h2 className="section-title">
        <i className="icon-alerts"></i> Alerts
      </h2>

      {disasters.length === 0 ? (
        <p>No disasters available to create alerts.</p>
      ) : (
        <form onSubmit={handleSubmit} className="alert-form">
          <div className="form-group">
            <label>Disaster</label>
            <select
              value={newAlert.disasterId}
              onChange={(e) => setNewAlert({...newAlert, disasterId: e.target.value})}
              required
            >
              {disasters.map(disaster => (
                <option key={disaster.id} value={disaster.id}>
                  {disaster.name} ({disaster.type})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Alert Type</label>
            <select
              value={newAlert.type}
              onChange={(e) => setNewAlert({...newAlert, type: e.target.value})}
              required
            >
              <option value="WARNING">Warning</option>
              <option value="ALERT">Alert</option>
              <option value="UPDATE">Update</option>
              <option value="ALL_CLEAR">All Clear</option>
            </select>
          </div>

          <div className="form-group">
            <label>Message</label>
            <input
              type="text"
              value={newAlert.message}
              onChange={(e) => setNewAlert({...newAlert, message: e.target.value})}
              placeholder="Enter alert message"
              required
            />
          </div>

          <button type="submit" className="btn-primary">
            Create Alert
          </button>
        </form>
      )}

      <div className="alert-list">
        {sortedAlerts.length === 0 ? (
          <p>No alerts issued yet. Stay ready to respond.</p>
        ) : (
          sortedAlerts.map(alert => (
            <div key={alert.id} className={`alert-item ${alertTypeColors[alert.type]}`}>
              <div className="alert-header">
                <span className="alert-type">{alert.type}</span>
                <span className="alert-time">
                  {new Date(alert.createdAt).toLocaleTimeString()}
                </span>
              </div>
              <div className="alert-message">{alert.message}</div>
              {alert.disaster && (
                <div className="alert-disaster">
                  Related to: {alert.disaster.name} ({alert.disaster.type})
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AlertFeed;
