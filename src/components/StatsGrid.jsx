import React from 'react';
import { Users, Package, Activity, TrendingUp } from 'lucide-react';

const StatsGrid = ({ activeNodes, totalPackets, avgRSSI, networkHealth }) => {
  const getHealthColor = (health) => {
    if (health === 'healthy') return '#28a745';
    if (health === 'warning') return '#ffc107';
    return '#dc3545';
  };

  const getRSSIColor = (rssi) => {
    if (rssi > -50) return '#28a745';
    if (rssi > -70) return '#ffc107';
    return '#dc3545';
  };

  return (
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-icon" style={{ background: '#667eea' }}>
          <Users size={24} color="white" />
        </div>
        <div className="stat-content">
          <h3>Active Nodes</h3>
          <div className="stat-value">{activeNodes}</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon" style={{ background: '#764ba2' }}>
          <Package size={24} color="white" />
        </div>
        <div className="stat-content">
          <h3>Total Packets</h3>
          <div className="stat-value">{totalPackets}</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon" style={{ background: getHealthColor(networkHealth) }}>
          <Activity size={24} color="white" />
        </div>
        <div className="stat-content">
          <h3>Network Health</h3>
          <div className="stat-value" style={{ color: getHealthColor(networkHealth) }}>
            {typeof networkHealth === 'string' ? networkHealth.toUpperCase() : '100%'}
          </div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-icon" style={{ background: getRSSIColor(avgRSSI) }}>
          <TrendingUp size={24} color="white" />
        </div>
        <div className="stat-content">
          <h3>Avg RSSI</h3>
          <div className="stat-value" style={{ color: getRSSIColor(avgRSSI) }}>
            {Math.round(avgRSSI)} dBm
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsGrid;