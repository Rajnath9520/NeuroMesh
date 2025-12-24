import React from 'react';
import { Database, Thermometer, Droplets, Gauge, Sprout } from 'lucide-react';
import { format } from 'date-fns';
import './NodeList.css'

const DataTable = ({ meshData, selectedNode }) => {
  const nodeData = selectedNode ? meshData[selectedNode] : null;

  const getSensorIcon = (key) => {
    switch (key) {
      case 'T': return <Thermometer size={16} />;
      case 'H': return <Droplets size={16} />;
      case 'P': return <Gauge size={16} />;
      case 'S': return <Sprout size={16} />;
      default: return null;
    }
  };

  const getSensorLabel = (key) => {
    const labels = {
      'T': 'Temperature',
      'H': 'Humidity',
      'P': 'Pressure',
      'S': 'Soil Moisture',
      'B': 'Battery'
    };
    return labels[key] || key;
  };

  const getSensorUnit = (key) => {
    const units = {
      'T': '°C',
      'H': '%',
      'P': 'hPa',
      'S': '',
      'B': '%'
    };
    return units[key] || '';
  };

  if (!selectedNode) {
    return (
      <div className="data-table">
        <h2>Sensor Data</h2>
        <div className="empty-state">
          <Database size={48} color="#ccc" />
          <p>No node selected</p>
          <small>Click on a node to view its data</small>
        </div>
      </div>
    );
  }

  if (!nodeData || nodeData.length === 0) {
    return (
      <div className="data-table">
        <h2>Sensor Data - Node {selectedNode}</h2>
        <div className="empty-state">
          <Database size={48} color="#ccc" />
          <p>No data available</p>
          <small>Waiting for sensor readings...</small>
        </div>
      </div>
    );
  }

  // Get latest reading
  const latestReading = nodeData[nodeData.length - 1];

  return (
    <div className="data-table">
      <h2>Sensor Data - {selectedNode}</h2>
      <div className="node-scroll-container">
      <div className="sensor-cards">
        {latestReading.sensor_data && Object.entries(latestReading.sensor_data).map(([key, value]) => (
          <div key={key} className="sensor-card">
            <div className="sensor-icon">
              {getSensorIcon(key)}
            </div>
            <div className="sensor-info">
              <span className="sensor-label">{getSensorLabel(key)}</span>
              <span className="sensor-value">
                {typeof value === 'number' ? value.toFixed(1) : value}
                <span className="sensor-unit">{getSensorUnit(key)}</span>
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="data-meta">
        <div className="meta-item">
          <span className="meta-label">Timestamp:</span>
          <span className="meta-value">
            {latestReading.timestamp ? format(new Date(latestReading.timestamp), 'PPpp') : 'N/A'}
          </span>
        </div>
        <div className="meta-item">
          <span className="meta-label">RSSI:</span>
          <span className="meta-value">{latestReading.rssi} dBm</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Hops:</span>
          <span className="meta-value">{latestReading.hops}</span>
        </div>
        <div className="meta-item">
          <span className="meta-label">Route:</span>
          <span className="meta-value">{latestReading.route}</span>
        </div>
      </div>

      <div className="data-history">
        <h3>Recent Readings ({nodeData.length})</h3>
        <div className="history-table">
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Temp</th>
                <th>Humidity</th>
                <th>RSSI</th>
                <th>Hops</th>
              </tr>
            </thead>
            <tbody>
              {nodeData.slice(-10).reverse().map((reading, index) => (
                <tr key={reading.id || index}>
                  <td>
                    {reading.timestamp ? format(new Date(reading.timestamp), 'HH:mm:ss') : 'N/A'}
                  </td>
                  <td>{reading.sensor_data?.T?.toFixed(1) || 'N/A'}°C</td>
                  <td>{reading.sensor_data?.H?.toFixed(1) || 'N/A'}%</td>
                  <td>{reading.rssi} dBm</td>
                  <td>{reading.hops}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      </div>
    </div>
  );
};

export default DataTable;