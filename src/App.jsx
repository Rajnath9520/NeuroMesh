import React, { useState, useEffect, memo  } from 'react';
import { subscribeToStatus, storeFirebasedata, isNodeConnected} from './firebase/config';
import Header from './components/Header';
import StatsGrid from './components/StatsGrid';
import NetworkCanvas from './components/NetworkCanvas';
import NodeList from './components/NodeList';
import DataTable from './components/DataTable';
import ActivityLog from './components/ActivityLog';
import './App.css';

import { onValue, ref } from "firebase/database";
import { database }  from "./firebase/config";

function App() {
  const [nodeStatus, setNodeStatus] = useState({});
  const [isConnected, setIsConnected] = useState(false);
  const [totalPackets, setTotalPackets] = useState(0);
  const lastTimestampRef = React.useRef({});


  // const [networkStats, setNetworkStats] = useState({
  //   total_packets: 0,
  //   active_nodes: 0,
  //   network_health: 'healthy'
  // });
  const [activityLog, setActivityLog] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const prevStatusRef = React.useRef({});

  const calculatedHealth = () => {
        if (activeNodes === 0) return "danger";
        if (avgRSSI < -80 || activeNodes===1) return "warning";
        return "healthy";
    };
  useEffect(() => {
  const connectedRef = ref(database, ".info/connected");

  const unsubscribe = onValue(connectedRef, (snapshot) => {
    setIsConnected(snapshot.val() === true);
  });

  return () => unsubscribe();
}, []);

  

useEffect(() => {
  const unsubscribeStatus = subscribeToStatus((status) => {
    Object.entries(status).forEach(([nodeId, data]) => {
      if (prevStatusRef.current[nodeId]?.status !== data.status) {
        addLog(`${nodeId} is now ${data.status}`, 'info');
      }
    });

    prevStatusRef.current = status;
    setNodeStatus(status);
  });

  return () => unsubscribeStatus();
}, []);

//Meshdata
  const meshData = React.useMemo(() => {
    const result = {};

    Object.entries(nodeStatus).forEach(([nodeKey, node]) => {
      result[nodeKey] = [
        {
          rssi: node.rssi,
          timestamp: node.timestamp,
          hops: node.hops,
          forwarded: node.forwarded,
          route:node.route,
        },
      ];
    });

    return result;
  }, [nodeStatus]);
//Routing
const routing = React.useMemo(() => {
  const result = {};
  Object.entries(nodeStatus).forEach(([nodeKey, node]) => {
    result[nodeKey] = {
      hops: node.hops,
      route: node.route,
      forwarded: node.forwarded,
    };
  });

  return result;
}, [nodeStatus]);
//total packets
// const totalPackets = React.useMemo(() => {
//   return Object.keys(nodeStatus).length;
// }, [nodeStatus]);
useEffect(() => {
  setTotalPackets(0);
}, []);

useEffect(() => {
  const unsubscribeStatus = subscribeToStatus((status) => {
    Object.entries(status).forEach(([nodeId, node]) => {
      const prevTimestamp = lastTimestampRef.current[nodeId];
      const currentTimestamp = node.timestamp;

      // REAL PACKET DETECTION
      if (
        currentTimestamp &&
        prevTimestamp &&
        currentTimestamp !== prevTimestamp
      ) {
        setTotalPackets(prev => prev + 1);
      }

      // Save latest timestamp
      lastTimestampRef.current[nodeId] = currentTimestamp;
    });

    setNodeStatus(status);
  });

  return () => unsubscribeStatus();
}, []);

//nodestatus
const uiNodes = React.useMemo(() => {
  const now = Date.now();

  return Object.entries(nodeStatus).reduce((acc, [nodeKey, node]) => {
    const lastSeenMs = node.timestamp
      ? new Date(node.timestamp.replace(" ", "T")).getTime()
      : null;

    acc[nodeKey] = {
      ...node,
      isOnline: isNodeConnected(node),
      lastSeen: lastSeenMs,
    };

    return acc;
  }, {});
}, [nodeStatus]);


  const addLog = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setActivityLog(prev => [{
      id: Date.now(),
      timestamp,
      message,
      type
    }, ...prev].slice(0, 30));
  };

  const clearLogs = () => {
    setActivityLog([]);
    addLog('Logs cleared', 'info');
  };

  // Calculate statistics
  // const activeNodes = Object.values(nodeStatus).filter(n => n.status === 'online').length;
  const activeNodes = Object.values(nodeStatus).filter(isNodeConnected).length;
  const avgRSSI = Object.values(nodeStatus).length > 0
    ? Object.values(nodeStatus).reduce((sum, n) => sum + (n.rssi || 0), 0) / Object.values(nodeStatus).length
    : 0;
  
  // const totalPackets = Object.values(meshData).reduce((sum, nodeData) => 
  //   sum + (Array.isArray(nodeData) ? nodeData.length : 0), 0
  // );

  useEffect(() => {
  const stop = storeFirebasedata();
  return () => stop();
}, []);


  return (
    <div className="app">
      <Header isConnected={isConnected} />
      
      <div className="container">
        <StatsGrid
          activeNodes={activeNodes}
          totalPackets={totalPackets}
          avgRSSI={avgRSSI}
          // networkHealth={networkStatus.network_health}
          networkHealth={calculatedHealth()}

        />

        <NetworkCanvas
          nodes={nodeStatus}
          routing={routing}
          onNodeClick={setSelectedNode}
        />

        <div className="grid-2col">
          <NodeList
            nodes={uiNodes}
            selectedNode={selectedNode}
            onNodeSelect={setSelectedNode}
          />

          <DataTable
            meshData={meshData}
            selectedNode={selectedNode}
          />
        </div>

        <ActivityLog
          logs={activityLog}
          onClear={clearLogs}
        />
      </div>
    </div>
  );
}

export default App;