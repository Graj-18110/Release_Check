import React from 'react';
import { Rocket, Plus } from 'lucide-react';

const Header = ({ onCreateClick }) => {
  return (
    <header className="main-header glass-panel">
      <div className="header-container">
        <div className="logo-group">
          <div className="logo-icon-wrapper">
            <Rocket className="logo-icon" />
          </div>
          <div>
            <h1>ShipCheck</h1>
            <p className="subtitle">Modern release pipeline checklist & tracking tool</p>
          </div>
        </div>

        <button className="btn btn-primary" onClick={onCreateClick}>
          <Plus size={18} />
          <span>New Release</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
