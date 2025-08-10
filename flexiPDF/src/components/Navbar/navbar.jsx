import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/themeContext';
import './navbar.css';

const Navbar = () => {
  const { darkMode, toggleTheme, colors } = useTheme();

  return (
    <div className="navbar">
      <div className="logo">
        <div className="logo-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <path d="M8 13h8"></path>
            <path d="M8 17h5"></path>
          </svg>
        </div>
        <h2 className="app-title">
          flexi<span className="app-title-light">PDF</span>
        </h2>
      </div>

      <div className="theme-toggle">
        <button
          onClick={toggleTheme}
          className="theme-toggle-button"
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {darkMode ? (
            <Sun size={20} color={colors.text} />
          ) : (
            <Moon size={20} color={colors.text} />
          )}
        </button>
      </div>
    </div>
  );
};

export default Navbar;