import React, { useState } from 'react';
import { useBlueprint } from '../context/BlueprintContext';
import { 
  Square, 
  Layers, 
  Plus, 
  Coffee, 
  Mic2, 
  Radio, 
  Tv, 
  Compass,
  Armchair,
  Grid,
  FileSpreadsheet,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Maximize2
} from 'lucide-react';

export const SidebarLibrary = ({ isCollapsed, onToggleCollapse }) => {
  const { addItem, setActiveModal } = useBlueprint();
  const [activeCategory, setActiveCategory] = useState('stage');
  const [activeSection, setActiveSection] = useState('canvas'); // 'canvas' | 'manifest'

  const libraryItems = {
    stage: [
      {
        type: 'stage',
        name: 'Main Modular Stage',
        desc: 'Elevated keynote / concert stage platform',
        width: 320,
        height: 120,
        color: '#b45309',
        layer: 'stage',
        props: { elevation: '1.2m', shape: 'rectangle' },
        icon: Square
      },
      {
        type: 'stage',
        name: 'Curved Front Stage',
        desc: 'Wide proscenium stage with curved apron',
        width: 400,
        height: 140,
        color: '#b45309',
        layer: 'stage',
        props: { elevation: '1.5m', shape: 'curved-front' },
        icon: Square
      },
      {
        type: 'stage',
        name: 'Catwalk / Runway Extension',
        desc: 'Fashion & keynote extension into audience',
        width: 70,
        height: 180,
        color: '#92400e',
        layer: 'stage',
        props: { elevation: '1.0m' },
        icon: Square
      },
      {
        type: 'led-wall',
        name: 'LED Video Backdrop Wall',
        desc: 'High-res LED video screen for presentations',
        width: 360,
        height: 18,
        color: '#334155',
        layer: 'av',
        props: { resolution: '4K UltraHD', pitch: '2.5mm' },
        icon: Tv
      },
      {
        type: 'podium',
        name: 'Keynote Speaker Podium',
        desc: 'Lectern with dual gooseneck mics',
        width: 40,
        height: 35,
        color: '#b45309',
        layer: 'stage',
        props: { dualMic: true },
        icon: Mic2
      },
      {
        type: 'lighting-truss',
        name: 'Overhead Lighting Truss',
        desc: 'Heavy-duty aluminum rigging with spots',
        width: 380,
        height: 22,
        color: '#475569',
        layer: 'av',
        props: { fixtures: 8 },
        icon: Radio
      }
    ],
    seating: [
      {
        type: 'seat-block',
        name: 'Theater Seating Block',
        desc: 'Configurable rows and columns grid',
        width: 240,
        height: 120,
        color: '#2563eb',
        layer: 'seating',
        capacity: 50,
        props: { rows: 5, cols: 10, isVIP: false, spacing: 14 },
        icon: Layers
      },
      {
        type: 'seat-block',
        name: 'VIP Front Row Block',
        desc: 'Spaced premium executive armchair seating',
        width: 260,
        height: 55,
        color: '#7c3aed',
        layer: 'seating',
        capacity: 16,
        props: { rows: 2, cols: 8, isVIP: true, spacing: 22 },
        icon: Armchair
      },
      {
        type: 'table-round',
        name: 'Round Banquet Table (8-Top)',
        desc: 'Dinner table with 8 numbered chairs',
        width: 80,
        height: 80,
        color: '#475569',
        layer: 'seating',
        capacity: 8,
        props: { tableSeats: 8 },
        icon: Compass
      },
      {
        type: 'table-round',
        name: 'VIP Gala Table (10-Top)',
        desc: 'Large 10-person round dining table',
        width: 95,
        height: 95,
        color: '#b45309',
        layer: 'seating',
        capacity: 10,
        props: { tableSeats: 10, isVIP: true },
        icon: Compass
      },
      {
        type: 'table-rect',
        name: 'Classroom / Workshop Table',
        desc: 'Long table with 4 front-facing chairs',
        width: 130,
        height: 50,
        color: '#2563eb',
        layer: 'seating',
        capacity: 4,
        props: { tableSeats: 4 },
        icon: Square
      },
      {
        type: 'seat',
        name: 'Individual VIP Chair',
        desc: 'Single VIP / speaker armchair',
        width: 32,
        height: 32,
        color: '#7c3aed',
        layer: 'seating',
        capacity: 1,
        icon: Armchair
      }
    ],
    av: [
      {
        type: 'speaker',
        name: 'Line-Array PA Speaker (L/R)',
        desc: 'Directional acoustic dispersion array',
        width: 25,
        height: 35,
        color: '#6366f1',
        layer: 'av',
        props: { watts: 1500, sensitivity: 98, targetDb: 85, dispersionAngle: 90, soundAngle: 90, wattage: '1500W' },
        icon: Radio
      },
      {
        type: 'subwoofer',
        name: 'Dual 18" Subwoofer Enclosure',
        desc: 'Low-frequency bass omni ground stack',
        width: 45,
        height: 25,
        color: '#4f46e5',
        layer: 'av',
        props: { watts: 2500, sensitivity: 101, targetDb: 85, dispersionAngle: 360, soundAngle: 360, wattage: '2500W' },
        icon: Radio
      },
      {
        type: 'camera-ptz',
        name: 'Robotic PTZ 4K Camera',
        desc: 'Pan-tilt-zoom robotic broadcast camera',
        width: 24,
        height: 24,
        color: '#059669',
        layer: 'av',
        props: { fovAngle: 65, sightDistance: 280, resolution: '4K/60p' },
        icon: Tv
      },
      {
        type: 'camera-jib',
        name: 'Jib Crane Camera Arm',
        desc: 'Sweeping audience and stage broadcast crane',
        width: 50,
        height: 50,
        color: '#059669',
        layer: 'av',
        props: { fovAngle: 80, sightDistance: 320, reach: '7.5m' },
        icon: Tv
      },
      {
        type: 'av-console',
        name: 'Front-of-House (FOH) Sound Console',
        desc: 'Audio mixing and lighting master control desk',
        width: 90,
        height: 40,
        color: '#475569',
        layer: 'av',
        props: { channels: 64 },
        icon: Square
      }
    ],
    safety: [
      {
        type: 'door-exit',
        name: 'Emergency Fire Exit Door',
        desc: 'Required fire egress corridor with 3m clearance',
        width: 50,
        height: 14,
        color: '#10b981',
        layer: 'safety',
        props: { egressWidth: '2.0m', minClearance: 75 },
        icon: Square
      },
      {
        type: 'door-entry',
        name: 'Main Public Entrance Foyer',
        desc: 'Double doors entrance for audience ingress',
        width: 90,
        height: 18,
        color: '#3b82f6',
        layer: 'safety',
        props: { doors: 4 },
        icon: Square
      },
      {
        type: 'fire-extinguisher',
        name: 'CO2 Fire Extinguisher Station',
        desc: 'Life safety rapid fire equipment',
        width: 20,
        height: 20,
        color: '#ef4444',
        layer: 'safety',
        icon: Square
      },
      {
        type: 'barrier',
        name: 'Mojo Crowd Barrier (Stage Riser)',
        desc: 'Heavy crowd separation barrier',
        width: 140,
        height: 10,
        color: '#64748b',
        layer: 'safety',
        icon: Square
      }
    ],
    decor: [
      {
        type: 'bar',
        name: 'Cocktail & Beverage Bar',
        desc: 'Modular hospitality and drink serving island',
        width: 140,
        height: 38,
        color: '#475569',
        layer: 'decor',
        props: { staff: 2 },
        icon: Coffee
      },
      {
        type: 'registration',
        name: 'Attendee Check-in & Badge Desk',
        desc: 'Welcome desk with NFC scanning kiosks',
        width: 150,
        height: 38,
        color: '#6366f1',
        layer: 'decor',
        props: { terminals: 3 },
        icon: Square
      }
    ]
  };

  const categories = [
    { id: 'stage', label: 'Stage' },
    { id: 'seating', label: 'Seats' },
    { id: 'av', label: 'AV/PA' },
    { id: 'safety', label: 'Safety' },
    { id: 'decor', label: 'Lounge' }
  ];

  return (
    <>
      <aside className={`sidebar-library ${isCollapsed ? 'collapsed' : ''}`}>
        {/* Brand Header */}
        <div className="sidebar-header">
          <div className="sidebar-title">
            <span>UQURA NODES</span>
            <span className="sidebar-title-badge">CAD</span>
          </div>
          {onToggleCollapse && (
            <button 
              className="btn-icon" 
              onClick={onToggleCollapse}
              title="Collapse Panel"
              style={{ width: 22, height: 22 }}
            >
              <ChevronLeft size={13} />
            </button>
          )}
        </div>

        {/* Workspace Category Links */}
        <div style={{ padding: '4px 12px 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ fontSize: '0.66rem', fontWeight: 700, letterSpacing: '0.06em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4, marginTop: 4 }}>
            WORKSPACE
          </div>
          <button 
            className={`dock-btn ${activeSection === 'canvas' ? 'active' : ''}`}
            onClick={() => setActiveSection('canvas')}
            style={{ width: '100%', justifyContent: 'flex-start', height: 28, fontSize: '0.73rem' }}
          >
            <Grid size={13} />
            <span>Floor Canvas</span>
          </button>
          <button 
            className={`dock-btn ${activeSection === 'templates' ? 'active' : ''}`}
            onClick={() => setActiveModal('templates')}
            style={{ width: '100%', justifyContent: 'flex-start', height: 28, fontSize: '0.73rem' }}
          >
            <Sparkles size={13} />
            <span>Venue Presets</span>
          </button>
        </div>

        {/* Equipment Palette Heading */}
        <div style={{ padding: '0 12px', fontSize: '0.66rem', fontWeight: 700, letterSpacing: '0.06em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
          EQUIPMENT PALETTE
        </div>

        {/* Category Tabs */}
        <div className="category-tabs">
          {categories.map(cat => (
            <button
              key={cat.id}
              className={`cat-tab-btn ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Items list */}
        <div className="library-items-list">
          {(libraryItems[activeCategory] || []).map((item, idx) => {
            const IconComp = item.icon || Square;
            return (
              <div
                key={idx}
                className="palette-card"
                onClick={() => addItem(item)}
                title={`Click to place "${item.name}" onto blueprint`}
              >
                <div 
                  className="palette-icon-box"
                  style={{ color: item.color }}
                >
                  <IconComp size={15} />
                </div>
                <div className="palette-info">
                  <div className="palette-item-name">{item.name}</div>
                  <div className="palette-item-desc">{item.desc}</div>
                </div>
                <button className="palette-add-btn" title="Add to canvas">
                  <Plus size={12} />
                </button>
              </div>
            );
          })}
        </div>

        {/* Bottom Workspace Card (Direct match to reference image) */}
        <div className="sidebar-footer-workspace">
          <div className="workspace-badge-pill">
            <div className="workspace-badge-icon">TW</div>
            <span>Team Workspace</span>
          </div>
          <span className="live-indicator-dot" title="Realtime Collaboration Online" />
        </div>
      </aside>

      {/* Floating Expand Toggle when collapsed */}
      {isCollapsed && (
        <button
          className="btn-icon"
          onClick={onToggleCollapse}
          title="Open Library Dock"
          style={{
            position: 'absolute',
            top: 74,
            left: 16,
            zIndex: 60,
            background: 'var(--bg-panel)',
            backdropFilter: 'var(--blur-dock)',
            border: '1px solid var(--border-medium)',
            borderRadius: 8,
            width: 32,
            height: 32,
            boxShadow: 'var(--shadow-dock)'
          }}
        >
          <ChevronRight size={15} />
        </button>
      )}
    </>
  );
};
