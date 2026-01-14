import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Layout/header' ;
import FeatureCard from '../../components/Dashboard/Featurecard';
import StatsCard from '../../components/Dashboard/Statscard';

const Home = () => {
  const navigate = useNavigate();
  
  const features = [
    {
      title: "Real-time Disaster Tracking",
      description: "Monitor active disasters with live updates and alerts",
      icon: "🌪️",
      color: "bg-blue-100"
    },
    {
      title: "Damage Assessment",
      description: "Document and evaluate disaster impact and damage",
      icon: "📊",
      color: "bg-purple-100"
    },
    {
      title: "Resource Management",
      description: "Allocate and track emergency resources efficiently",
      icon: "🛠️",
      color: "bg-green-100"
    },
    {
      title: "Emergency Communication",
      description: "Secure communication platform for response teams",
      icon: "📡",
      color: "bg-red-100"
    },
    {
      title: "Volunteer Coordination",
      description: "Organize and deploy volunteers where needed most",
      icon: "👥",
      color: "bg-yellow-100"
    },
    {
      title: "Geospatial Mapping",
      description: "Interactive maps with real-time location data",
      icon: "🗺️",
      color: "bg-indigo-100"
    }
  ];

  const stats = [
    { value: "24/7", label: "Emergency Monitoring", icon: "⏰" },
    { value: "1,247", label: "Active Volunteers", icon: "🦺" },
    { value: "89", label: "Response Teams", icon: "🚑" },
    { value: "23", label: "Active Incidents", icon: "⚠️" }
  ];

  return (
    <div className="min-h-screen">
      <Header />
      
      <main className="container">
        {/* Hero Section */}
        <section className="hero">
          <h1 className="hero-title">Disaster Response System</h1>
          <p className="hero-description">
            Comprehensive emergency management platform for coordinating disaster response, 
            managing resources, and ensuring effective communication during critical situations.
          </p>
          <div className="btn-group">
            <button 
              onClick={() => navigate('/login')}
              className="btn btn-primary"
            >
              Sign In / Register
            </button>
            <button 
              onClick={() => navigate('/protocols')}
              className="btn btn-secondary"
            >
              Emergency Protocols
            </button>
          </div>
        </section>

        {/* Features Section */}
        <section className="features-section">
          <h2 className="section-title">Core Capabilities</h2>
          <p className="section-description">
            Integrated tools for comprehensive disaster response and emergency management
          </p>
          <div className="features-grid">
            {features.map((feature, index) => (
              <FeatureCard 
                key={index}
                title={feature.title}
                description={feature.description}
                icon={feature.icon}
                color={feature.color}
              />
            ))}
          </div>
        </section>

        {/* Stats Section */}
        <section className="stats-section">
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <StatsCard 
                key={index}
                value={stat.value}
                label={stat.label}
                icon={stat.icon}
              />
            ))}
          </div>
        </section>

        {/* Call to Action */}
        <section className="cta-section">
          <h3 className="cta-title">Ready to Respond?</h3>
          <p className="cta-description">
            Sign in to access the command center and coordinate emergency response efforts
          </p>
          <button 
            onClick={() => navigate('/login')}
            className="btn btn-primary"
          >
            Sign In / Register
          </button>
        </section>
      </main>
    </div>
  );
};

export default Home;