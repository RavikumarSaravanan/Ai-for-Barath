import React from 'react';
import { NavLink } from 'react-router-dom';
import '../styles/Navigation.css';

function Navigation() {
  return (
    <nav className="navigation">
      <NavLink 
        to="/learning" 
        className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
      >
        📘 Learning Assistant
      </NavLink>
      <NavLink 
        to="/developer" 
        className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
      >
        👨‍💻 Developer Tools
      </NavLink>
      <NavLink 
        to="/knowledge" 
        className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
      >
        🧠 Knowledge Manager
      </NavLink>
    </nav>
  );
}

export default Navigation;
