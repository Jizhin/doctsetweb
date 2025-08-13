// Header.js
import React from 'react';
import './Header.css';

const Header = () => {
  return (
    <header className="main-header">
      <div className="logo-container">
        <a href="/" className="logo-link">
          <span className="logo-text">Medi<span className="logo-highlight">Hub</span></span>
        </a>
      </div>
      <nav className="navigation-links">
        <ul>
          <li><a href="/" className="nav-link">Home</a></li>
          <li><a href="/about" className="nav-link">About Us</a></li>
          <li><a href="/login" className="nav-link">Login</a></li>
        </ul>
      </nav>
    </header>
  );
};

export default Header;