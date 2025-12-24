import React from 'react';
import { Wifi, WifiOff, Radio } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import './NodeList.css';



const NodeList = ({ nodes, selectedNode, onNodeSelect }) => {
  const getRSSIQuality = (rssi) => {
    if (rssi > -50) return { label: 'Excellent', color: '#28a745', width: 100 };
    if (rssi > -60) return { label: 'Good', color: '#28a745', width: 75 };
    if (rssi > -70) return { label: 'Fair', color: '#ffc107', width: 50 };
    return { label: 'Weak', color: '#dc3545', width: 25 };
  };

  return (
    <div className="node-list">
      <h2>Node Status</h2>
      <div className="node-scroll-container">
      {Object.keys(nodes).length === 0 ? (
        <div className="empty-state">
          <Radio size={48} color="#ccc" />
          <p>No nodes detected</p>
          <small>Waiting for nodes to come online...</small>
        </div>
      ) : (
        Object.entries(nodes).map(([nodeId, nodeData]) => {
          const isOnline = nodeData.status === 'online';
          const isHub = nodeId === '255';
          const isSelected = selectedNode === nodeId;
          const rssiQuality = getRSSIQuality(nodeData.rssi || 0);

          return (
            <div
              key={nodeId}
              className={`node-item ${isSelected ? "selected" : ""}`}
              onClick={() => onNodeSelect(nodeId)}
            >
              <div className="node-header">
                <div className="node-info">
                  {nodeData.isOnline ? (
                    <Wifi size={20} color="#28a745" />
                  ) : (
                    <WifiOff size={20} color="#dc3545" />
                  )}
                  <div>
                    <span className="node-id">
                      {isHub ? "Hub" : ` ${nodeId}`}
                    </span>
                    <span className="node-type">
                      {isHub ? "USB Dongle" : "Sensor Node"}
                    </span>
                  </div>
                </div>

                <span className={`status-badge ${nodeData.isOnline ? 'online' : 'offline'}`}>
                  {nodeData.isOnline ? 'ONLINE' : 'OFFLINE'}
                </span>
              </div>

              <div className="node-details">
                <div className="detail-row">
                  <span className="label">RSSI:</span>
                  <div className="rssi-container">
                    <div className="rssi-bar-bg">
                      <div
                        className="rssi-bar-fill"
                        style={{
                          width: `${rssiQuality.width}%`,
                          backgroundColor: rssiQuality.color,
                        }}
                      />
                    </div>
                    <span style={{ color: rssiQuality.color }}>
                      {Math.round(nodeData.rssi || 0)} dBm ({rssiQuality.label})
                    </span>
                  </div>
                </div>

                {!isHub && (
                  <div className="detail-row">
                    <span className="label">Hops:</span>
                    <span className="value">{nodeData.hops || 0}</span>
                  </div>
                )}

                <div className="detail-row">
                  <span className="label">Last Seen:</span>
                  {/* <span className="value">
                    {nodeData.last_seen ? formatDistanceToNow(new Date(nodeData.timestamp), { addSuffix: true }) : 'Never'}
                  </span> */}
                  <span className="value">
                    {nodeData.timestamp
                      ? formatDistanceToNow(
                          new Date(nodeData.timestamp.replace(" ", "T")),
                          { addSuffix: true }
                        )
                      : "Never"}
                  </span>
                </div>
              </div>
            </div>
          );
        })
      )}
      </div>
    </div>
  );
};

export default NodeList;