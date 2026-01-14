import React, { useEffect, useState, useContext } from 'react';
import Header from '../../components/Layout/header';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';

const Protocols = () => {
  const { user, logout, socket } = useContext(AuthContext);
  const navigate = useNavigate();
  const [showBanner, setShowBanner] = useState(false);
  const [matchedProtocol, setMatchedProtocol] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  const emergencyProtocols = [
    { title: "Hurricane Response", match: "HURRICANE", steps: ["Activate emergency operations center", "Deploy search and rescue teams", "Establish evacuation routes", "Set up emergency shelters"], color: "blue" },
    { title: "Earthquake Response", match: "EARTHQUAKE", steps: ["Assess structural damage", "Coordinate with urban search and rescue", "Set up medical triage centers", "Restore critical infrastructure"], color: "orange" },
    { title: "Wildfire Response", match: "FIRE", steps: ["Coordinate with fire departments", "Establish containment lines", "Evacuate threatened areas", "Monitor weather conditions"], color: "red" },
    { title: "Flood Response", match: "FLOOD", steps: ["Monitor water levels", "Deploy sandbagging teams", "Rescue stranded individuals", "Assess water contamination risks"], color: "teal" }
  ];

  const standardProcedures = [
    { title: "Communication Protocol", content: "All team members must check in every 2 hours during active incidents. Use designated radio channels for coordination." },
    { title: "Safety Guidelines", content: "PPE must be worn at all times in affected areas. Never work alone in hazardous zones. Follow the buddy system for all operations." },
    { title: "Chain of Command", content: "Report through established hierarchy. Incident Commander has final authority. Document all decisions and actions for after-action review." }
  ];

  useEffect(() => {
    if (!socket) return;

    socket.on('newAlert', (alert) => {
      console.log('🚨 New Alert Received:', alert);
      if (["medical", "responder", "coordinator"].includes(user.role)) {
        const match = emergencyProtocols.find(p => alert?.disaster?.type?.toUpperCase() === p.match);
        if (match) setMatchedProtocol(match);
        setShowBanner(true);
        setTimeout(() => setShowBanner(false), 5000);
      }
    });

    return () => {
      socket.off('newAlert');
    };
  }, [socket, user]);

  if (!user) return null;

  return (
    <div className="protocols-page">
      <Header />

      <main className="container">
        <div className="protocols-header">
          <h1>Emergency Protocols</h1>
          <div className="user-info">
            <span>Welcome, {user?.name}</span>
            <button onClick={logout} className="btn-logout">Logout</button>
          </div>
        </div>

        {showBanner && matchedProtocol && (
          <div className="protocol-alert-banner">
            <strong>🚨 {matchedProtocol.title} Activated:</strong>
            Immediate action recommended based on real-time alert.
          </div>
        )}

        {matchedProtocol && (
          <div className={`protocol-modal ${matchedProtocol.color}`}>
            <h2>{matchedProtocol.title}</h2>
            <ol>
              {matchedProtocol.steps.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ol>
            <button className="btn-close" onClick={() => setMatchedProtocol(null)}>Close</button>
          </div>
        )}

        <div className="protocols-grid">
          {emergencyProtocols.map((protocol, index) => (
            <div key={index} className={`protocol-card ${protocol.color}`}>
              <h2>{protocol.title}</h2>
              <ol>
                {protocol.steps.map((step, stepIndex) => (
                  <li key={stepIndex}>{step}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>

        <div className="procedures-section">
          <h2>Standard Operating Procedures</h2>
          <div className="procedures-list">
            {standardProcedures.map((procedure, index) => (
              <div key={index} className="procedure-card">
                <h3>{procedure.title}</h3>
                <p>{procedure.content}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Protocols;
