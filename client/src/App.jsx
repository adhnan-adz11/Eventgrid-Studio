import React, { useRef, useEffect, useState } from 'react';
import { BlueprintProvider, useBlueprint } from './context/BlueprintContext';
import { Navbar } from './components/Navbar';
import { Toolbar } from './components/Toolbar';
import { SidebarLibrary } from './components/SidebarLibrary';
import { BlueprintCanvas } from './components/BlueprintCanvas';
import { InspectorPanel } from './components/InspectorPanel';
import { TemplatesModal } from './components/TemplatesModal';
import { SeatGeneratorModal } from './components/SeatGeneratorModal';
import { SafetyComplianceModal } from './components/SafetyComplianceModal';
import { IsometricViewModal } from './components/IsometricViewModal';
import { Toast } from './components/Toast';

const AppInner = () => {
  const svgRef = useRef(null);
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const { 
    selectedId, 
    removeItem, 
    duplicateItem, 
    rotateItem, 
    undo, 
    redo, 
    saveBlueprint, 
    setActiveTool 
  } = useBlueprint();

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if user is typing in an input or textarea
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const cmdOrCtrl = isMac ? e.metaKey : e.ctrlKey;

      if (cmdOrCtrl && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (cmdOrCtrl && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      } else if (cmdOrCtrl && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveBlueprint();
      } else if (cmdOrCtrl && e.key.toLowerCase() === 'd' && selectedId) {
        e.preventDefault();
        duplicateItem(selectedId);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault();
        removeItem(selectedId);
      } else if (e.key.toLowerCase() === 'r' && selectedId) {
        e.preventDefault();
        rotateItem(selectedId, 15);
      } else if (e.key.toLowerCase() === 'v') {
        setActiveTool('select');
      } else if (e.key.toLowerCase() === 'h') {
        setActiveTool('pan');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId, removeItem, duplicateItem, rotateItem, undo, redo, saveBlueprint, setActiveTool]);

  return (
    <div className="app-container">
      {/* Top Navbar */}
      <Navbar svgRef={svgRef} />

      {/* Sub-toolbar (CAD controls, Zoom, Overlays) */}
      <Toolbar />

      {/* 3-Column Architecture Studio Workspace */}
      <div className="workspace-container">
        {/* Left: Component Palette */}
        <SidebarLibrary 
          isCollapsed={leftCollapsed} 
          onToggleCollapse={() => setLeftCollapsed(!leftCollapsed)} 
        />

        {/* Center: CAD Floor Plan Canvas */}
        <BlueprintCanvas svgRef={svgRef} />

        {/* Right: Properties & Venue Inspector */}
        <InspectorPanel 
          isCollapsed={rightCollapsed} 
          onToggleCollapse={() => setRightCollapsed(!rightCollapsed)} 
        />
      </div>

      {/* Interactive Feature Modals */}
      <TemplatesModal />
      <SeatGeneratorModal />
      <SafetyComplianceModal />
      <IsometricViewModal />

      {/* Notifications */}
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <BlueprintProvider>
      <AppInner />
    </BlueprintProvider>
  );
}
