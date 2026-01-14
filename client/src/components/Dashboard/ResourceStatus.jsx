import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { motion, AnimatePresence } from 'framer-motion';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const ResourceStatus = ({ resources = [], socket }) => {
  console.log('✅ ResourceStatus rendered with:', resources);
  const [filter, setFilter] = useState('all');

  const filteredResources = filter === 'all'
    ? resources
    : resources.filter(res => res.category === filter);

  const sortedResources = [...resources].sort((a, b) => a.category.localeCompare(b.category));

  const chartData = {
    labels: sortedResources.map(res => res.category),
    datasets: [{
      label: 'Quantity Available',
      data: sortedResources.map(res => res.quantity),
      backgroundColor: 'rgba(54, 162, 235, 0.7)',
      borderColor: 'rgba(54, 162, 235, 1)',
      borderWidth: 1
    }]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: {
        display: true,
        text: 'Resource Inventory Overview',
        font: { size: 16 }
      }
    }
  };

  return (
    <div className="resource-status">
      <h2 className="section-title">
        <i className="icon-resources"></i> Resource Management
      </h2>

      <div className="resource-controls">
        <select onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All Categories</option>
          {[...new Set(resources.map(res => res.category))].map(category => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </div>

      <div className="resource-chart">
        {resources.length === 0 ? (
          <p>No resources registered. Add supplies to your inventory.</p>
        ) : (
          <Bar data={chartData} options={options} />
        )}
      </div>

      <div className="resource-table">
        <table>
          <thead>
            <tr>
              <th>Category</th>
              <th>Name</th>
              <th>Quantity</th>
              <th>Location</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {filteredResources.map(resource => (
                <motion.tr
                  key={resource.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <td>{resource.category}</td>
                  <td>{resource.name}</td>
                  <td>{resource.quantity}</td>
                  <td>{resource.location}</td>
                  <td>
                    <span className={`status-${resource.status.toLowerCase()}`}>
                      {resource.status}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ResourceStatus;