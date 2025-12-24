import { initializeApp } from 'firebase/app';
import { 
  getFirestore,
  collection,
  addDoc,
  serverTimestamp
} from "firebase/firestore";
import { getDatabase, ref, onValue, off, query, limitToLast, orderByChild,onChildAdded } from 'firebase/database';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
}

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

const firestore = getFirestore(app);

const NODE_TIMEOUT_MS = 30000; // 30 seconds at this time later we will see.


// Database references
// export const meshDataRef = (nodeId = null) => {
//   if (nodeId) {
//     return ref(database, `mesh_data/${nodeId}`);
//   }
//   return ref(database, 'mesh_data');
// };

export const statusRef = (nodeId = null) => {
  if (nodeId) {
    return ref(database, `network_status/${nodeId}`);
  }
  return ref(database, 'network_status');
};

// export const routingRef = (nodeId = null) => {
//   if (nodeId) {
//     return ref(database, `routing/${nodeId}`);
//   }
//   return ref(database, 'routing');
// };

// export const networkStatsRef = () => {
//   return ref(database, 'network_status');
// };

// Helper
// export const subscribeToMeshData = (nodeId, callback) => {
//   const dataRef = query(
//     meshDataRef(nodeId),
//     orderByChild('timestamp'),
//     limitToLast(50)
//   );
  
//   onValue(dataRef, (snapshot) => {
//     const data = [];
//     snapshot.forEach((child) => {
//       data.push({
//         id: child.key,
//         ...child.val()
//       });
//     });
//     callback(data);
//   });
  
//   return () => off(dataRef);
// };

export const subscribeToStatus = (callback) => {
  const statusReference = statusRef();
  
  onValue(statusReference, (snapshot) => {
    const status = snapshot.val() || {};
    callback(status);
  });
  
  return () => off(statusReference);
};

// export const subscribeToRouting = (callback) => {
//   const routingReference = routingRef();
  
//   onValue(routingReference, (snapshot) => {
//     const routing = snapshot.val() || {};
//     callback(routing);
//   });
  
//   return () => off(routingReference);
// };

export const isNodeConnected = (node) => {
  if (!node?.timestamp) return false;

  const nodeTime = new Date(node.timestamp).getTime();
  const now = Date.now();

  return (now - nodeTime) <= NODE_TIMEOUT_MS;
};


export const subscribeToNetworkStats = (callback) => {
  const statsReference = networkStatsRef();
  
  onValue(statsReference, (snapshot) => {
    const stats = snapshot.val() || {};
    callback(stats);
  });
  
  return () => off(statsReference);
};

export const storeFirebasedata = () => {
  const statsReference = ref(database, 'network_status');

  const unsubscribe = onChildAdded(statsReference, async (snapshot) => {
    const data = snapshot.val();
    if (!data) return;

    try {
      // await addDoc(collection(firestore, "network_stats_history"), {
      //   rtdbKey: snapshot.key,   
      //   ...data,
      //   timestamp: serverTimestamp(),
      // });
      await addDoc(collection(firestore, "network_stats_history"), {
            nodeKey: snapshot.key,   
        nodeId: data.id,         
        mac: data.mac,
        rssi: data.rssi,
        hops: data.hops,
        forwarded: data.forwarded,
        route: data.route,
        createdAt: serverTimestamp(),
            });
    } catch (error) {
      console.error("Firestore write failed:", error);
    }
  });

  return () => off(statsReference);
};

export { database };