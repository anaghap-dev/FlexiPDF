import React, { createContext, useState, useContext, useEffect } from 'react';

// Create context
const ThemeContext = createContext();

// Theme provider component
export const ThemeProvider = ({ children }) => {
  // Check local storage for theme preference or use default
  const storedTheme = localStorage.getItem('darkMode') === 'true';
  const [darkMode, setDarkMode] = useState(storedTheme);

  // Update document with theme class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark-mode');
    } else {
      document.documentElement.classList.remove('dark-mode');
    }
    localStorage.setItem('darkMode', darkMode);
  }, [darkMode]);

  // Toggle theme function
  const toggleTheme = () => {
    setDarkMode(!darkMode);
  };

  // Theme values
  const theme = {
    darkMode,
    toggleTheme,
    colors: darkMode ? {
      primary: '#9D5CFF',
      primaryHover: '#8B5CF6',
      secondary: '#2D2B55',
      secondaryText: '#9D5CFF',
      highlight: '#1E1E3F',
      text: '#E4E4E4',
      textSecondary: '#ADADAD',
      border: '#4A4A7C',
      light: '#8B5CF6',
      gradientFrom: '#8B5CF6',
      gradientTo: '#4F46E5',
      background: '#121212',
      cardBg: '#1E1E3F',
      error: '#FF5370',
      errorBg: '#2C1A22',
      success: '#A9FF68',
      successBg: '#193123',
      info: '#78D3F9',
      infoBg: '#1C2D3E'
    } : {
      primary: '#6D28D9',
      primaryHover: '#5B21B6',
      secondary: '#EDE9FE',
      secondaryText: '#5B21B6',
      highlight: '#F5F3FF',
      text: '#1F1F35',
      textSecondary: '#6B7280',
      border: '#C4B5FD',
      light: '#8B5CF6',
      gradientFrom: '#8B5CF6',
      gradientTo: '#4F46E5',
      background: '#FFFFFF',
      cardBg: '#FFFFFF',
      error: '#EF4444',
      errorBg: '#FEE2E2',
      success: '#10B981',
      successBg: '#DCFCE7',
      info: '#3B82F6',
      infoBg: '#DBEAFE'
    }
  };

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook to use theme context
export const useTheme = () => useContext(ThemeContext);