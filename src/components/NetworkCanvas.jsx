import React, { useEffect, useRef } from 'react';

const HUB_ID = '255';

const NetworkCanvas = ({ nodes }) => {
  const canvasRef = useRef(null);
  const nodePositions = useRef({});
  const packetsRef = useRef([]);
  const animationRef = useRef(null);
  const lastSendTime = useRef({});

  class Packet {
    constructor(path) {
      this.path = path; // Array of node IDs route
      this.currentSegment = 0;
      this.progress = 0;
      this.speed = 0.015;
    }

    update() {
      this.progress += this.speed;
      if (this.progress >= 1) {
        this.progress = 0;
        this.currentSegment++;
      }
      return this.currentSegment >= this.path.length - 1;
    }

    draw(ctx) {
      if (this.currentSegment >= this.path.length - 1) return;
      
      const from = this.path[this.currentSegment];
      const to = this.path[this.currentSegment + 1];
      
      const fromPos = nodePositions.current[from];
      const toPos = nodePositions.current[to];
      if (!fromPos || !toPos) return;

      const x = fromPos.x + (toPos.x - fromPos.x) * this.progress;
      const y = fromPos.y + (toPos.y - fromPos.y) * this.progress;

      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#28a745';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const radius = Math.min(rect.width, rect.height) * 0.35;

    // Position of nodes
    nodePositions.current = {};
    nodePositions.current[HUB_ID] = { x: cx, y: cy };

    const sensorIds = Object.keys(nodes).filter(id => id !== HUB_ID);
    sensorIds.forEach((id, i) => {
      const angle = (i / sensorIds.length) * Math.PI * 2;
      nodePositions.current[id] = {
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius
      };
    });

    const animate = () => {
      ctx.clearRect(0, 0, rect.width, rect.height);

      // Draw node-to-node connections --grey lines
      ctx.strokeStyle = '#999';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 5]); // Dashed line
      
      for (let i = 0; i < sensorIds.length; i++) {
        for (let j = i + 1; j < sensorIds.length; j++) {
          const p1 = nodePositions.current[sensorIds[i]];
          const p2 = nodePositions.current[sensorIds[j]];
          if (p1 && p2) {
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }
      
      ctx.setLineDash([]); // Reset to solid line... keep in mind

      // Draw hub connections we have to keep lighter lines
      ctx.strokeStyle = '#d0d0d0';
      ctx.lineWidth = 2.5;
      sensorIds.forEach(id => {
        const p = nodePositions.current[id];
        const h = nodePositions.current[HUB_ID];
        if (p && h) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(h.x, h.y);
          ctx.stroke();
        }
      });

      // Draw packets
      packetsRef.current = packetsRef.current.filter(packet => {
        const done = packet.update();
        packet.draw(ctx);
        return !done;
      });

      // Generate packets based on hops and routing table
      const now = Date.now();
      sensorIds.forEach(id => {
        const node = nodes[id];
        if (!node || node.status !== 'online') return;
        
        if (!lastSendTime.current[id]) lastSendTime.current[id] = 0;
        
        const sendInterval = 2500;
        
        if (now - lastSendTime.current[id] > sendInterval) {
          const hops = node.hops || 0;
          const route = node.route || [0, 0, 0, 0];
          
          let path = [id]; // Start with the current node
          
          if (hops === 0) {
            // Direct to hub
            path.push(HUB_ID);
          } else if (hops === 1) {
            // One hop: current to route[0] to HUB 
            if (route[0] !== 0) {
              const nextNode = route[0].toString();
              if (nodePositions.current[nextNode]) {
                path.push(nextNode);
              }
            }
            path.push(HUB_ID);
          } else if (hops === 2) {
            // Two hops: current to  route[0] to route[1] to HUB
            if (route[0] !== 0) {
              const firstNode = route[0].toString();
              if (nodePositions.current[firstNode]) {
                path.push(firstNode);
              }
            }
            if (route[1] !== 0) {
              const secondNode = route[1].toString();
              if (nodePositions.current[secondNode]) {
                path.push(secondNode);
              }
            }
            path.push(HUB_ID);
          } else if (hops >= 3) {
            // Three or more hops
            for (let i = 0; i < Math.min(hops, 4); i++) {
              if (route[i] !== 0) {
                const hopNode = route[i].toString();
                if (nodePositions.current[hopNode]) {
                  path.push(hopNode);
                }
              }
            }
            path.push(HUB_ID);
          }
          
          // Create packet with the complete path
          if (path.length > 1) {
            packetsRef.current.push(new Packet(path));
            lastSendTime.current[id] = now;
          }
        }
      });

      // Draw HUB
      ctx.beginPath();
      ctx.arc(cx, cy, 35, 0, Math.PI * 2);
      ctx.fillStyle = '#ffc107';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('HUB', cx, cy);

      // Draw sensor nodes
      sensorIds.forEach(id => {
        const p = nodePositions.current[id];
        const node = nodes[id];
        const rssi = Math.round(node?.rssi ?? -50);
        const hops = node?.hops ?? 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, 22, 0, Math.PI * 2);
        ctx.fillStyle = '#667eea';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(id, p.x, p.y);

        ctx.fillStyle = '#333';
        ctx.font = '11px sans-serif';
        ctx.fillText(`${rssi} dBm`, p.x, p.y + 35);
        ctx.fillText(`Hops: ${hops}`, p.x, p.y + 50);
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(animationRef.current);
  }, [nodes]);

  return (
    <div className="network-canvas">
      <h1 style={{ color: '#667eea', textAlign: 'center' }}>Network Topology</h1>
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '550px',
          background: '#fafafa',
          borderRadius: '10px',
          border: '2px solid #e0e0e0'
        }}
      />
    </div>
  );
};

export default NetworkCanvas;