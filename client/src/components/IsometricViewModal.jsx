import React, { useState } from 'react';
import { useBlueprint } from '../context/BlueprintContext';
import { X, Box } from 'lucide-react';

export const IsometricViewModal = () => {
  const { activeModal, setActiveModal, blueprint } = useBlueprint();
  const [pitch, setPitch] = useState(30); // degrees
  const [yaw, setYaw] = useState(45); // degrees
  const [stageHeight, setStageHeight] = useState(25); // visual extrusion height

  if (activeModal !== 'isometric') return null;

  const items = blueprint.items || [];
  const canvasW = 900;
  const canvasH = 550;
  const centerX = canvasW / 2;
  const centerY = 160;

  // Isometric projection helper
  const rad = (deg) => (deg * Math.PI) / 180;
  const toIso = (x, y, z = 0) => {
    const nx = (x - 600) * 0.7;
    const ny = (y - 400) * 0.7;

    const cosY = Math.cos(rad(yaw));
    const sinY = Math.sin(rad(yaw));
    const cosP = Math.cos(rad(pitch));
    const sinP = Math.sin(rad(pitch));

    const rx = nx * cosY - ny * sinY;
    const ry = (nx * sinY + ny * cosY) * sinP - z * cosP;

    return {
      x: centerX + rx,
      y: centerY + ry + 140
    };
  };

  return (
    <div className="modal-overlay" onClick={() => setActiveModal(null)}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 940, maxHeight: '92vh' }}>
        <div className="modal-header">
          <div className="modal-title">
            <Box size={18} />
            3D Isometric Venue Perspective
          </div>
          <button className="btn-icon btn-ghost" onClick={() => setActiveModal(null)}>
            <X size={18} />
          </button>
        </div>

        {/* 3D Viewport Controls */}
        <div style={{ padding: '8px 18px', background: 'var(--bg-card)', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 24, fontSize: '0.76rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: 'var(--text-muted)' }}>Pitch:</span>
            <input
              type="range"
              min="15"
              max="55"
              value={pitch}
              onChange={e => setPitch(Number(e.target.value))}
              style={{ width: 80, accentColor: 'var(--accent-primary)' }}
            />
            <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{pitch}&deg;</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: 'var(--text-muted)' }}>Orbit:</span>
            <input
              type="range"
              min="0"
              max="90"
              value={yaw}
              onChange={e => setYaw(Number(e.target.value))}
              style={{ width: 80, accentColor: 'var(--accent-primary)' }}
            />
            <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{yaw}&deg;</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: 'var(--text-muted)' }}>Stage Height:</span>
            <input
              type="range"
              min="10"
              max="60"
              value={stageHeight}
              onChange={e => setStageHeight(Number(e.target.value))}
              style={{ width: 80, accentColor: 'var(--accent-stage)' }}
            />
            <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{stageHeight}px</span>
          </div>
        </div>

        <div className="modal-body" style={{ padding: 0, background: 'var(--bg-canvas)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <svg width={canvasW} height={canvasH} viewBox={`0 0 ${canvasW} ${canvasH}`} style={{ overflow: 'visible' }}>
            {/* Isometric Floor Slab */}
            {(() => {
              const p1 = toIso(0, 0, 0);
              const p2 = toIso(1200, 0, 0);
              const p3 = toIso(1200, 800, 0);
              const p4 = toIso(0, 800, 0);
              return (
                <g>
                  {/* Floor Surface */}
                  <polygon
                    points={`${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y} ${p4.x},${p4.y}`}
                    fill="#151c27"
                    stroke="#334155"
                    strokeWidth="1.2"
                  />
                  {/* Outer Walls Extrusion */}
                  <line x1={p1.x} y1={p1.y} x2={p1.x} y2={p1.y - 30} stroke="#475569" strokeWidth="1.5" />
                  <line x1={p2.x} y1={p2.y} x2={p2.x} y2={p2.y - 30} stroke="#475569" strokeWidth="1.5" />
                  <line x1={p4.x} y1={p4.y} x2={p4.x} y2={p4.y - 30} stroke="#475569" strokeWidth="1.5" />
                </g>
              );
            })()}

            {/* Extruded 3D Objects */}
            {items.map((item) => {
              const x1 = item.x;
              const y1 = item.y;
              const x2 = item.x + item.width;
              const y2 = item.y + item.height;

              // STAGE 3D EXTRUSION
              if (item.type === 'stage') {
                const h = stageHeight;
                const b1 = toIso(x1, y1, 0);
                const b2 = toIso(x2, y1, 0);
                const b3 = toIso(x2, y2, 0);
                const b4 = toIso(x1, y2, 0);

                const t1 = toIso(x1, y1, h);
                const t2 = toIso(x2, y1, h);
                const t3 = toIso(x2, y2, h);
                const t4 = toIso(x1, y2, h);

                return (
                  <g key={item.id}>
                    {/* Front Face */}
                    <polygon
                      points={`${t4.x},${t4.y} ${t3.x},${t3.y} ${b3.x},${b3.y} ${b4.x},${b4.y}`}
                      fill="#78350f"
                      stroke="#92400e"
                      strokeWidth="1"
                    />
                    {/* Top Surface */}
                    <polygon
                      points={`${t1.x},${t1.y} ${t2.x},${t2.y} ${t3.x},${t3.y} ${t4.x},${t4.y}`}
                      fill="#b45309"
                      stroke="#d97706"
                      strokeWidth="1.2"
                    />
                    <text x={(t1.x + t3.x) / 2} y={(t1.y + t3.y) / 2} textAnchor="middle" fill="#fff" fontSize="10" fontWeight="600">
                      {item.name}
                    </text>
                  </g>
                );
              }

              // LED WALL 3D TOWER
              if (item.type === 'led-wall') {
                const h = 70;
                const t1 = toIso(x1, y1, h);
                const t2 = toIso(x2, y1, h);
                const b1 = toIso(x1, y1, 0);
                const b2 = toIso(x2, y1, 0);

                return (
                  <g key={item.id}>
                    <polygon
                      points={`${t1.x},${t1.y} ${t2.x},${t2.y} ${b2.x},${b2.y} ${b1.x},${b1.y}`}
                      fill="#0f172a"
                      stroke="#475569"
                      strokeWidth="1.5"
                    />
                    <text x={(t1.x + t2.x) / 2} y={(t1.y + b1.y) / 2} textAnchor="middle" dominantBaseline="middle" fill="#cbd5e1" fontSize="9" fontWeight="600">
                      LED BACKDROP
                    </text>
                  </g>
                );
              }

              // SPEAKER STACK (Elevated PA)
              if (item.type === 'speaker') {
                const spkBase = toIso(x1 + item.width / 2, y1 + item.height / 2, 40);
                const spkGround = toIso(x1 + item.width / 2, y1 + item.height / 2, 0);
                return (
                  <g key={item.id}>
                    <line x1={spkGround.x} y1={spkGround.y} x2={spkBase.x} y2={spkBase.y} stroke="#475569" strokeWidth="1" strokeDasharray="2 2" />
                    <rect x={spkBase.x - 10} y={spkBase.y - 12} width={20} height={24} rx="2" fill="#1e293b" stroke="#2563eb" strokeWidth="1" />
                  </g>
                );
              }

              // BROADCAST CAMERA PEDESTAL
              if (item.type.startsWith('camera')) {
                const camTop = toIso(x1 + item.width / 2, y1 + item.height / 2, 30);
                const camGround = toIso(x1 + item.width / 2, y1 + item.height / 2, 0);
                return (
                  <g key={item.id}>
                    <line x1={camGround.x - 8} y1={camGround.y} x2={camTop.x} y2={camTop.y} stroke="#059669" strokeWidth="1" />
                    <line x1={camGround.x + 8} y1={camGround.y} x2={camTop.x} y2={camTop.y} stroke="#059669" strokeWidth="1" />
                    <circle cx={camTop.x} cy={camTop.y} r={5} fill="#1e293b" stroke="#059669" strokeWidth="1.2" />
                  </g>
                );
              }

              // SEATING TIERS & TABLES
              const p1 = toIso(x1, y1, 4);
              const p2 = toIso(x2, y1, 4);
              const p3 = toIso(x2, y2, 4);
              const p4 = toIso(x1, y2, 4);

              return (
                <polygon
                  key={item.id}
                  points={`${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y} ${p4.x},${p4.y}`}
                  fill={item.type === 'table-round' ? 'rgba(71, 85, 105, 0.4)' : 'rgba(37, 99, 235, 0.25)'}
                  stroke={item.type === 'table-round' ? '#64748b' : '#3b82f6'}
                  strokeWidth="0.8"
                />
              );
            })}
          </svg>
        </div>

        <div className="modal-footer">
          <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginRight: 'auto' }}>
            Architectural 3D perspective sightline preview.
          </span>
          <button className="btn btn-secondary" onClick={() => setActiveModal(null)}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
