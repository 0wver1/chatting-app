import React from 'react';
import { Sun, Moon } from 'lucide-react';
import './ThemeSwitcher.css';

const ThemeSwitcher = ({ isDarkMode, toggleDarkMode }) => {
  return (
    <div className="theme-switcher" onClick={toggleDarkMode}>
      <Sun className={`theme-icon sun ${!isDarkMode ? 'visible' : ''}`} />
      <Moon className={`theme-icon moon ${isDarkMode ? 'visible' : ''}`} />
    </div>
  );
};

export default ThemeSwitcher;
