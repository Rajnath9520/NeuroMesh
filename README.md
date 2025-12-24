# ESP-NOW Mesh Network - React Firebase Visualizer

## 📦 Complete Project Structure

```
esp-mesh-visualizer/
├── package.json
├── vite.config.js
├── index.html
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── App.css
│   ├── firebase/
│   │   └── config.js
│   └── components/
│       ├── Header.jsx
│       ├── StatsGrid.jsx
│       ├── NetworkCanvas.jsx
│       ├── NodeList.jsx
|       ├── NodeList.css
│       ├── DataTable.jsx
│       └── ActivityLog.jsx
└── README.md
```

---

## 🚀 Quick Start

### Step 1: Create Project Directory

```bash
mkdir esp-mesh-visualizer
cd esp-mesh-visualizer
```

### Step 2: Initialize Project

Create all the files provided above in their respective locations.

### Step 3: Install Dependencies

```bash
npm install
```

This will install:
- React 18
- Firebase SDK
- Recharts (for future charts)
- Lucide React (icons)
- date-fns (date formatting)
- Vite (build tool)

---

## 🔥 Firebase Setup

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.com)
2. Click "Add Project"
3. Enter project name: `esp-mesh-network`
4. Continue through setup

### 2. Enable Realtime Database

1. In Firebase Console, go to **Build → Realtime Database**
2. Click **Create Database**
3. Choose location (closest to you)
4. Start in **Test Mode** (we'll add rules later)

### 3. Get Firebase Configuration

1. Go to **Project Settings** (gear icon)
2. Scroll to "Your apps"
3. Click **Web** icon (</>) to add web app
4. Register app with nickname: `mesh-visualizer`
5. Copy the `firebaseConfig` object

### 4. Update Configuration File

Edit `src/firebase/config.js`:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "esp-mesh-network.firebaseapp.com",
  databaseURL: "https://esp-mesh-network-default-rtdb.firebaseio.com",
  projectId: "esp-mesh-network",
  storageBucket: "esp-mesh-network.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890"
};
```

### 5. Setup Database Structure


```
/network_status
  /node1
      forwarde:false
      timestamp: "2024-01-15T10:23:45"
      hops: 0
      id:"X"
      mac:"F4:XX:Y:xx:xx:Y"
      rssi: -45
      route:"[0,0,0,0]"
      sensor_data:
        T: 25.5
        H: 60.2
        P: 1013.2
        S: 450
        B: 100



### 6. Update Security Rules

In Firebase Console → Realtime Database → Rules:

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

**For production**, use the secure rules(Not these given rules here).

---

## 🏃 Running the Application

### Development Mode

```bash
npm run dev
```

The app will open at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

This creates optimized files in `dist/` folder.

### Preview Production Build

```bash
npm run preview
```

---

## 🔌 Connect to Your Mesh Network

### 1. Ensure Python Middleware is Running

```bash
python3 python_middleware.py /dev/ttyUSB0
```

The middleware should be:
- ✅ Connected to Firebase
- ✅ Receiving packets from ESP32 hub
- ✅ Uploading data to Firebase

### 2. Verify Data in Firebase

1. Open Firebase Console
2. Go to Realtime Database
3. You should see data appearing under:
   - `/mesh_data/`
   - `/status/`

### 3. Open React App

Navigate to `http://localhost:3000`

You should see:
- **Active Nodes** count updating
- **Network topology** visualization
- **Node list** with real-time status
- **Activity log** showing events

---

## 📊 Features

### Real-Time Updates
- **Live node status** - See when nodes come online/offline
- **RSSI monitoring** - Track signal strength in real-time
- **Packet counting** - Total packets received
- **Network health** - Overall system status

### Interactive Visualization
- **Network topology canvas** - Visual representation of mesh
- **Click nodes** - Select node to view detailed data
- **Animated connections** - See data flow (in simulation mode)

### Data Display
- **Sensor readings** - Temperature, humidity, pressure, soil moisture
- **Historical data** - Last 10 readings per node
- **Timestamps** - Human-readable time formatting
- **RSSI quality indicators** - Color-coded signal strength

### Activity Logging
- **Real-time events** - Node status changes, data received
- **Color-coded logs** - Info, success, warning, error
- **Auto-scroll** - Latest events at top
- **Clear function** - Remove old logs

---

## 🎨 Customization

### Change Color Scheme

Edit `src/App.css`:

```css
/* Change primary color */
.header-icon,
.header-title h1,
.stat-card:nth-child(1) .stat-icon {
  background: #your-color; /* Change this */
}
```

### Modify Update Intervals

Edit `src/firebase/config.js`:

```javascript
// Change how many recent packets to show
limitToLast(50)  // Show last 50 packets
```

### Add More Sensor Types

Edit `src/components/DataTable.jsx`:

```javascript
const getSensorLabel = (key) => {
  const labels = {
    'T': 'Temperature',
    'H': 'Humidity',
    'P': 'Pressure',
    'S': 'Soil Moisture',
    'B': 'Battery',
  };
  return labels[key] || key;
};
```

---

## 🔧 Troubleshooting

### No Data Appearing

**Check Firebase Connection:**
```bash
# In browser console (F12)
# You should NOT see any Firebase errors
```


**Check Database Rules:**
- Make sure `.read` and `.write` are set to `true` in test mode

### Nodes Not Showing

**Check Database Structure:**
1. Open Firebase Console
2. Navigate to `/status/`
3. Verify nodes exist with this structure:
```json
{
  "1": {
    "last_seen": "2024-01-15T10:23:45",
    "rssi": -45,
    "hops": 0,
    "status": "online"
  }
}
```

### Canvas Not Drawing

**Check Browser Console:**
```
F12 → Console → Look for errors
```

**Verify Node Positions:**
The canvas calculates positions based on node count. Need at least 1 node.

### Build Errors

**Clear Cache:**
```bash
rm -rf node_modules
rm package-lock.json
npm install
```

**Check Node Version:**
```bash
node --version  # Should be 16.x or higher
```

---

## 📱 Mobile Responsive

The app is responsive and works on:
- 📱 Mobile phones (320px+)
- 📱 Tablets (768px+)
- 💻 Desktops (1024px+)
- 🖥️ Large screens (1400px+)

---

## 🚀 Deployment Options

### Deploy to Firebase Hosting

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize
firebase init hosting

# Build
npm run build

# Deploy
firebase deploy --only hosting
```

Your app will be live at: `https://your-project.firebaseapp.com`

### Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel
```

### Deploy to Netlify

```bash
# Build
npm run build

# Drag and drop the 'dist' folder to Netlify
```

---

## 📈 Performance Tips

### Optimize Firebase Queries

```javascript
// Limit data fetched
query(meshDataRef(nodeId), limitToLast(10))

// Use indexes for better performance
// In Firebase Console → Database → Rules → add:
{
  "rules": {
    "mesh_data": {
      "$node_id": {
        ".indexOn": ["timestamp"]
      }
    }
  }
}
```

### Reduce Re-renders

Already optimized:
- ✅ Memoized callbacks
- ✅ Efficient state updates
- ✅ Conditional subscriptions

---

## 🎯 Next Features to Add

### 1. Historical Charts
```bash
# Already included Recharts
import { LineChart, Line, XAxis, YAxis } from 'recharts';
```

### 2. Real-time Alerts
```javascript
// Add to App.jsx
if (nodeData.rssi < -80) {
  addLog(`Warning: Node ${nodeId} has weak signal!`, 'warning');
}
```

### 3. Export Data
```javascript
// Add export button
const exportData = () => {
  const json = JSON.stringify(meshData, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  // Download file
};
```

### 4. User Authentication
```javascript
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
```

---

## 🐛 Known Issues

### Issue: Canvas not resizing
**Fix:** Refresh page after window resize

### Issue: Old data persisting
**Fix:** Clear browser cache or use incognito mode

### Issue: Firebase quota exceeded
**Fix:** Upgrade to Firebase Blaze plan (pay-as-you-go)

---

## 📚 Resources

- [React Documentation](https://react.dev)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Vite Documentation](https://vitejs.dev)
- [Lucide Icons](https://lucide.dev)

---

## ✅ Checklist

- [ ] Node.js 16+ installed
- [ ] Firebase project created
- [ ] Realtime Database enabled
- [ ] Firebase config updated in `config.js`
- [ ] All dependencies installed (`npm install`)
- [ ] Python middleware running and connected
- [ ] Dev server started (`npm run dev`)
- [ ] Seeing real-time data in browser
- [ ] Nodes appearing in visualization
- [ ] Activity log showing events

**If all checked, your React visualizer is fully operational! 🎉**

---



**Happy monitoring! 🚀**
