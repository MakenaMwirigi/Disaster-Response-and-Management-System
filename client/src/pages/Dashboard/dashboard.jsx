import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Layout/header';
import DisasterMap from '../../components/Dashboard/DisasterMap';
import ResourceStatus from '../../components/Dashboard/ResourceStatus';
import VolunteerList from '../../components/Dashboard/VolunteerList';
import AlertFeed from '../../components/Dashboard/AlertFeed';
import {
  getDisasters,
  getAlerts,
  getResources,
  getVolunteers,
  reportDisaster,
  createAlert,
  registerVolunteer,
  createResource
} from '../../services/api';

const Dashboard = () => {
  const { user, logout, socket, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [disasters, setDisasters] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [resources, setResources] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [matchedProtocol, setMatchedProtocol] = useState(null);
  const [showResourceModal, setShowResourceModal] = useState(false);
  const [showVolunteerModal, setShowVolunteerModal] = useState(false);
  const [newResource, setNewResource] = useState({ name: '', quantity: 0, location: '', category: '', status: 'AVAILABLE' });
  const [newVolunteer, setNewVolunteer] = useState({ name: '', email: '', skills: '', availability: 'FULL_TIME' });

  const emergencyProtocols = [
    { title: "Hurricane Response", match: "HURRICANE", steps: ["Activate emergency operations center", "Deploy search and rescue teams", "Establish evacuation routes", "Set up emergency shelters"], color: "blue" },
    { title: "Earthquake Response", match: "EARTHQUAKE", steps: ["Assess structural damage", "Coordinate with urban search and rescue", "Set up medical triage centers", "Restore critical infrastructure"], color: "orange" },
    { title: "Wildfire Response", match: "FIRE", steps: ["Coordinate with fire departments", "Establish containment lines", "Evacuate threatened areas", "Monitor weather conditions"], color: "red" },
    { title: "Flood Response", match: "FLOOD", steps: ["Monitor water levels", "Deploy sandbagging teams", "Rescue stranded individuals", "Assess water contamination risks"], color: "teal" }
  ];

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate('/login');
      return;
    }

    const loadData = async () => {
      try {
        const [disastersRes, alertsRes, resourcesRes, volunteersRes] = await Promise.all([
          getDisasters(),
          getAlerts(),
          getResources(),
          getVolunteers()
        ]);

        setDisasters(disastersRes.data);
        setAlerts(alertsRes.data);
        setResources(resourcesRes.data);
        setVolunteers(volunteersRes.data);
      } catch (error) {
        console.error('Dashboard API error:', error?.response?.data || error.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();

    if (socket) {
      socket.on('newDisaster', (disaster) => {
        setDisasters(prev => [disaster, ...prev]);
      });

      socket.on('newAlert', (alert) => {
        setAlerts(prev => [alert, ...prev]);
        if (["medical", "responder", "coordinator"].includes(user.role)) {
          const match = emergencyProtocols.find(p => alert?.disaster?.type?.toUpperCase() === p.match);
          if (match) setMatchedProtocol(match);
        }
      });

      socket.on('resourceUpdate', (updatedResource) => {
        setResources(prev => prev.map(res => res.id === updatedResource.id ? updatedResource : res));
      });

      socket.on('volunteerUpdate', (updatedVolunteer) => {
        setVolunteers(prev => prev.map(vol => vol.id === updatedVolunteer.id ? updatedVolunteer : vol));
      });
    }

    return () => {
      if (socket) {
        socket.off('newDisaster');
        socket.off('newAlert');
        socket.off('resourceUpdate');
        socket.off('volunteerUpdate');
      }
    };
  }, [user, navigate, socket, loading]);

  const handleReportDisaster = async (disasterData) => {
    try {
      const response = await reportDisaster(disasterData);
      return response;
    } catch (error) {
      console.error('Error reporting disaster:', error);
    }
  };

  const handleCreateAlert = async (alertData) => {
    try {
      const response = await createAlert(alertData);
      return response;
    } catch (error) {
      console.error('Error creating alert:', error);
    }
  };

  const submitResource = async () => {
  try {
    await createResource(newResource);
    const updated = await getResources();
    setResources(updated.data);
    setShowResourceModal(false);
    setNewResource({ name: '', quantity: 0, location: '', category: '', status: 'AVAILABLE' });
  } catch (e) {
    console.error('Failed to add resource:', e);
  }
};

const submitVolunteer = async () => {
  try {
    await registerVolunteer(newVolunteer);
    const updated = await getVolunteers();
    setVolunteers(updated.data);
    setShowVolunteerModal(false);
    setNewVolunteer({ name: '', email: '', skills: '', availability: 'FULL_TIME' });
  } catch (e) {
    console.error('Failed to register volunteer:', e);
  }
};

  if (loading || isLoading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <Header />
      <main className="container">
        <div className="dashboard-header">
          <h1>Command Center Dashboard</h1>
          <div className="user-info">
            <span>Welcome, {user.name} ({user.role})</span>
            <button onClick={logout} className="btn-logout">Logout</button>
          </div>
        </div>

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

        <div className="dashboard-tabs">
          <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>Overview ({alerts.length})</button>
          <button className={activeTab === 'resources' ? 'active' : ''} onClick={() => setActiveTab('resources')}>Resources ({resources.length})</button>
          <button className={activeTab === 'personnel' ? 'active' : ''} onClick={() => setActiveTab('personnel')}>Personnel ({volunteers.length})</button>
        </div>

        <div className="dashboard-content">
          {activeTab === 'overview' && (
            <div className="dashboard-overview">
              <div className="map-container">
                <DisasterMap disasters={disasters} onReportDisaster={handleReportDisaster} />
              </div>
              <div className="alerts-container">
                <AlertFeed alerts={alerts} onCreateAlert={handleCreateAlert} disasters={disasters} />
              </div>
            </div>
          )}

          {activeTab === 'resources' && (
            <div className="resources-section">
              <button className="btn-primary" onClick={() => setShowResourceModal(true)}>+ Add Resource</button>
              <ResourceStatus resources={resources} socket={socket} />
            </div>
          )}

          {activeTab === 'personnel' && (
            <div className="volunteer-section">
              <button className="btn-primary" onClick={() => setShowVolunteerModal(true)}>+ Register Volunteer</button>
              <VolunteerList volunteers={volunteers} socket={socket} />
            </div>
          )}
        </div>

        {showResourceModal && (
          <div className="modal">
            <div className="modal-content">
              <h3>Add New Resource</h3>
              <input placeholder="Name" value={newResource.name} onChange={e => setNewResource({ ...newResource, name: e.target.value })} />
              <input placeholder="Category" value={newResource.category} onChange={e => setNewResource({ ...newResource, category: e.target.value })} />
              <input placeholder="Location" value={newResource.location} onChange={e => setNewResource({ ...newResource, location: e.target.value })} />
              <input type="number" placeholder="Quantity" value={newResource.quantity} onChange={e => setNewResource({ ...newResource, quantity: parseInt(e.target.value) })} />
              <select value={newResource.status} onChange={e => setNewResource(prev => ({ ...prev, status: e.target.value }))}>
        <option value="ADEQUATE">Adequate</option>
        <option value="LOW">Low</option>
        <option value="CRITICAL">critical</option>
      </select>
              <button onClick={submitResource}>Save</button>
              <button onClick={() => setShowResourceModal(false)}>Cancel</button>
            </div>
          </div>
        )}

        {showVolunteerModal && (
          <div className="modal">
            <div className="modal-content">
              <h3>Register New Volunteer</h3>
              <input placeholder="Full Name" value={newVolunteer.name} onChange={e => setNewVolunteer({ ...newVolunteer, name: e.target.value })} />
              <input placeholder="Email" value={newVolunteer.email} onChange={e => setNewVolunteer({ ...newVolunteer, email: e.target.value })} />
              <input placeholder="Skills" value={newVolunteer.skills} onChange={e => setNewVolunteer({ ...newVolunteer, skills: e.target.value })} />
              <select value={newVolunteer.availability} onChange={e => setNewVolunteer({ ...newVolunteer, availability: e.target.value })}>
                <option value="FULL_TIME">Full Time</option>
                <option value="PART_TIME">Part Time</option>
                <option value="ON_CALL">On Call</option>
              </select>
              <button onClick={submitVolunteer}>Save</button>
              <button onClick={() => setShowVolunteerModal(false)}>Cancel</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;

