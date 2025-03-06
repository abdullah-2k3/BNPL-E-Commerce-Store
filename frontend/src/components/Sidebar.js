import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Sidebar.css'; // Ensure you have this CSS file

function Sidebar() {
  return (
    <div className="sidebar">
      <Link to="/customerdashboard" className="sidebar-btn dashboard-btn">📊 Dashboard</Link>
      <Link to="/customerorders" className="sidebar-btn orders-btn">📦 My Orders</Link>
    </div>
  );
}

export default Sidebar;

