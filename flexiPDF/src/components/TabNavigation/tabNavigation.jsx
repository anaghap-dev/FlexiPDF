import React from 'react';
import { Merge, Scissors, RotateCw } from 'lucide-react';
import { useTheme } from '../../context/themeContext';
import './tabNavigation.css';

const TabNavigation = ({ activeTab, setActiveTab }) => {
  const { colors } = useTheme();
  
  return (
    <div className="tab-navigation">
      <button
        onClick={() => setActiveTab('merge')}
        className={`tab-button ${activeTab === 'merge' ? 'active' : ''}`}
        style={{
          backgroundColor: activeTab === 'merge' ? colors.primary : '',
          color: activeTab === 'merge' ? 'white' : ''
        }}
      >
        <Merge
          className="tab-icon"
          size={24}
          color={activeTab === 'merge' ? 'white' : colors.light}
        />
        <span className="tab-label">Merge PDFs</span>
      </button>
      <button
        onClick={() => setActiveTab('split')}
        className={`tab-button ${activeTab === 'split' ? 'active' : ''}`}
        style={{
          backgroundColor: activeTab === 'split' ? colors.primary : '',
          color: activeTab === 'split' ? 'white' : ''
        }}
      >
        <Scissors
          className="tab-icon"
          size={24}
          color={activeTab === 'split' ? 'white' : colors.light}
        />
        <span className="tab-label">Split PDF</span>
      </button>
      <button
        onClick={() => setActiveTab('rotate')}
        className={`tab-button ${activeTab === 'rotate' ? 'active' : ''}`}
        style={{
          backgroundColor: activeTab === 'rotate' ? colors.primary : '',
          color: activeTab === 'rotate' ? 'white' : ''
        }}
      >
        <RotateCw
          className="tab-icon"
          size={24}
          color={activeTab === 'rotate' ? 'white' : colors.light}
        />
        <span className="tab-label">Rotate PDF</span>
      </button>
    </div>
  );
};

export default TabNavigation;