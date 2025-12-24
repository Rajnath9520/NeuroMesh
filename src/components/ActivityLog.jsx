import React, { useEffect, useRef } from 'react';
import { Trash2, Terminal } from 'lucide-react';

const ActivityLog = ({ logs, onClear }) => {
  const logContainerRef = useRef(null);

  useEffect(() => {
    // Auto-scroll to top when new log is added........
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = 0;
    }
  }, [logs]);

  const getLogIcon = (type) => {
    switch (type) {
      case 'error': return '❌';
      case 'warning': return '⚠️';
      case 'success': return '✓';
      default: return 'ℹ️';
    }
  };

  return (
    <div className="activity-log">
      <div className="log-header">
        <div className="log-title">
          <Terminal size={20} />
          <h2>Activity Log</h2>
          <span className="log-count">({logs.length})</span>
        </div>
        <button className="clear-button" onClick={onClear}>
          <Trash2 size={16} />
          Clear Logs
        </button>
      </div>

      <div className="log-container" ref={logContainerRef}>
        {logs.length === 0 ? (
          <div className="empty-state">
            <Terminal size={48} color="#ccc" />
            <p>No activity yet</p>
            <small>Logs will appear here as events occur</small>
          </div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className={`log-entry log-${log.type}`}>
              <span className="log-icon">{getLogIcon(log.type)}</span>
              <span className="log-timestamp">[{log.timestamp}]</span>
              <span className="log-message">{log.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ActivityLog;