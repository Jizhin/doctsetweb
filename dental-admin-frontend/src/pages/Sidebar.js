import React from 'react';
import './Sidebar.css';

const Sidebar = () => {
  return (
    <nav className="sidebar">
      <ul className="sidebar-list">
        <li className="sidebar-item"><a href="/">Home</a></li>
        <li className="sidebar-item"><a href="#">Login</a></li>
      </ul>
    </nav>
  );
};

export default Sidebar;