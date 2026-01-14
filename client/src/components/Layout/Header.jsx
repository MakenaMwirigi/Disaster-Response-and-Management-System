import React from 'react';
import { Link } from 'react-router-dom';

const Header = () => {
  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo">
          <span className="logo-icon">DRS</span>
          <span className="logo-text">Disaster Response System</span>
        </Link>
        <nav className="nav">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/dashboard" className="nav-link">Dashboard</Link>
          <Link to="/protocols" className="nav-link">Protocols</Link>
        </nav>
        <div className="header-actions">
          <Link to="/login" className="btn btn-primary">Sign In</Link>
        </div>
      </div>
    </header>
  );
};

export default Header;