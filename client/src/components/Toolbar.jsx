import React from 'react';
import { useBlueprint } from '../context/BlueprintContext';
import { 
  MousePointer, 
  Hand, 
  Maximize2, 
  Volume2, 
  Video, 
  ShieldAlert, 
  Grid, 
  Zap,
  Box,
  Users
} from 'lucide-react';

export const Toolbar = () => {
  const {
    activeTool,
    setActiveTool,
    snapGrid,
    setSnapGrid,
    showAcoustics,
    setShowAcoustics,
    showCameraFov,
    setShowCameraFov,
    showSafetyClearance,
    setShowSafetyClearance,
    showSignalWires,
    setShowSignalWires,
    setActiveModal,
    zoomToFit
  } = useBlueprint();

  return (
    <div className="floating-bottom-dock">
      {/* Primary Navigation Tools: Select vs Pan */}
      <button
        className={`dock-btn ${activeTool === 'select' ? 'active' : ''}`}
        onClick={() => setActiveTool('select')}
        title="Selection & Transform Tool (V)"
      >
        <MousePointer size={13} />
        <span>Select</span>
      </button>

      <button
        className={`dock-btn ${activeTool === 'pan' ? 'active' : ''}`}
        onClick={() => setActiveTool('pan')}
        title="Pan Canvas (H / Space+Drag)"
      >
        <Hand size={13} />
        <span>Pan</span>
      </button>

      <div className="dock-divider" />

      {/* Auto Seating Wizard Modal Launcher */}
      <button
        className="dock-btn"
        onClick={() => setActiveModal('seat-generator')}
        title="Launch Automated Seating Generator Wizard"
      >
        <Users size={13} />
        <span>Auto Seating</span>
      </button>

      {/* Node Bezier Signal Wires Toggle */}
      <button
        className={`dock-btn ${showSignalWires ? 'active' : ''}`}
        onClick={() => setShowSignalWires(!showSignalWires)}
        title="Toggle Signal Routing Cables & Node Beziers"
      >
        <Zap size={13} color={showSignalWires ? '#a78bfa' : 'currentColor'} />
        <span>Signal Wires</span>
      </button>

      {/* Line-Array Acoustic Waves Toggle */}
      <button
        className={`dock-btn ${showAcoustics ? 'active' : ''}`}
        onClick={() => setShowAcoustics(!showAcoustics)}
        title="Toggle Line-Array PA Sound Dispersion Waves"
      >
        <Volume2 size={13} color={showAcoustics ? '#60a5fa' : 'currentColor'} />
        <span>Audio Waves</span>
      </button>

      {/* Broadcast Camera Field of View Toggle */}
      <button
        className={`dock-btn ${showCameraFov ? 'active' : ''}`}
        onClick={() => setShowCameraFov(!showCameraFov)}
        title="Toggle Broadcast Camera Sightlines & FOV"
      >
        <Video size={13} color={showCameraFov ? '#34d399' : 'currentColor'} />
        <span>Camera FOV</span>
      </button>

      {/* Life Safety Clearance Buffers Toggle */}
      <button
        className={`dock-btn ${showSafetyClearance ? 'active' : ''}`}
        onClick={() => setShowSafetyClearance(!showSafetyClearance)}
        title="Toggle Emergency Exit Safety Corridors"
      >
        <ShieldAlert size={13} color={showSafetyClearance ? '#f87171' : 'currentColor'} />
        <span>Safety Egress</span>
      </button>

      <div className="dock-divider" />

      {/* 3D Isometric View */}
      <button
        className="dock-btn"
        onClick={() => setActiveModal('isometric')}
        title="View 3D Elevated Orbit Perspective"
      >
        <Box size={13} />
        <span>3D Orbit</span>
      </button>

      {/* Snap to Grid */}
      <button
        className={`dock-icon-btn dock-btn ${snapGrid ? 'active' : ''}`}
        onClick={() => setSnapGrid(!snapGrid)}
        title="Toggle Grid Snapping"
      >
        <Grid size={13} />
      </button>

      {/* Zoom to Fit */}
      <button
        className="dock-icon-btn dock-btn"
        onClick={() => zoomToFit(window.innerWidth, window.innerHeight)}
        title="Zoom to Fit Hall (Shift + 1)"
      >
        <Maximize2 size={13} />
      </button>
    </div>
  );
};
