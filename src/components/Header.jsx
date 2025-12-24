import React from 'react';
import { Activity } from 'lucide-react';

const Header = ({ isConnected }) => {
  return (
    <header className="header">
      <div className="header-content">
        <div className="header-title">
          <Activity size={32} className="header-icon" />
          <div>
            <h1>ESP-NOW Mesh Network Visualizer</h1>
            <p>Real-time monitoring</p>
          </div>
        </div>
        <div className="connection-status">
              <span className={`status-dot ${isConnected ? "status-online" : "status-offline"}`}></span>
              <span>{isConnected ? "Connected to Firebase" : "Disconnected"}</span>
</div>

      </div>
    </header>
  );
};

export default Header;