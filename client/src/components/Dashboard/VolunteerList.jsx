import React, { useState } from 'react';
import { registerVolunteer } from '../../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';

const VolunteerList = ({ volunteers = [], socket }) => {
  console.log('✅ VolunteerList rendered with:', volunteers);

  const [searchTerm, setSearchTerm] = useState('');
  const [newVolunteer, setNewVolunteer] = useState({
    name: '',
    email: '',
    skills: '',
    availability: 'FULL_TIME'
  });

  const filteredVolunteers = volunteers.filter(volunteer =>
    volunteer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    volunteer.skills.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedVolunteers = [...filteredVolunteers].sort((a, b) => a.name.localeCompare(b.name));

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewVolunteer(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const payload = {
      ...newVolunteer,
      skills: newVolunteer.skills
        .split(',')
        .map(skill => skill.trim())
        .filter(skill => skill.length > 0)
    };
    console.log('📦 Submitting volunteer:', payload);

    await registerVolunteer(payload);
    setNewVolunteer({
      name: '',
      email: '',
      skills: '',
      availability: 'FULL_TIME'
    });
  } catch (error) {
    console.error('Error adding volunteer:', error);
  }
};


  const statusColors = {
    AVAILABLE: 'status-available',
    ASSIGNED: 'status-assigned',
    UNAVAILABLE: 'status-unavailable'
  };

  return (
    <div className="volunteer-management">
      <h2 className="section-title">
        <i className="icon-personnel"></i> Volunteer Coordination
      </h2>

      <div className="volunteer-controls">
        <input
          type="text"
          placeholder="Search volunteers..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="volunteer-form">
        <h3>Register New Volunteer</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input
              name="name"
              value={newVolunteer.name}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              name="email"
              type="email"
              value={newVolunteer.email}
              onChange={handleInputChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Skills</label>
            <input
              name="skills"
              value={newVolunteer.skills}
              onChange={handleInputChange}
              placeholder="Comma separated skills"
              required
            />
          </div>
          <div className="form-group">
            <label>Availability</label>
            <select
              name="availability"
              value={newVolunteer.availability}
              onChange={handleInputChange}
              required
            >
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="ON_CALL">On Call</option>
            </select>
          </div>
          <button type="submit" className="btn-primary">
            Register Volunteer
          </button>
        </form>
      </div>

      <div className="volunteer-table">
        {sortedVolunteers.length === 0 ? (
          <p>No volunteers yet. Invite team members to join</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Skills</th>
                <th>Availability</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {sortedVolunteers.map(volunteer => (
                  <motion.tr
                    key={volunteer.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <td>{volunteer.name}</td>
                    <td>{volunteer.email}</td>
                    <td>{volunteer.skills}</td>
                    <td>{volunteer.availability.replace('_', ' ')}</td>
                    <td>
                      <span className={statusColors[volunteer.status]}>
                        {volunteer.status}
                      </span>
                    </td>
                    <td>
                      <button className="btn-assign">Assign</button>
                      <button className="btn-contact">Contact</button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default VolunteerList;

