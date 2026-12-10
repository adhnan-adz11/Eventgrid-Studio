import React, { useState } from 'react';
import { useBlueprint } from '../context/BlueprintContext';
import { 
  LayoutGrid, 
  Save, 
  Download, 
  FileText, 
  ShieldCheck, 
  Database, 
  Printer, 
  ChevronDown, 
  Users, 
  Video, 
  Volume2,
  Sun,
  Moon,
  FolderOpen,
  Share2
} from 'lucide-react';
import { exportBlueprintToJSON, exportCanvasToImage, generatePrintableReport } from '../utils/exportUtils';

export const Navbar = ({ svgRef }) => {
  const { 
    blueprint, 
    setBlueprint, 
    saveBlueprint, 
    isSaving, 
    dbStatus, 
    notify 
  } = useBlueprint();

  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [theme, setTheme] = useState('dark');

  // Toggle theme attribute on HTML element
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (next === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  };

  // Calculate live capacity & stats from items
  const totalCapacity = (blueprint.items || []).reduce((acc, item) => {
    if (item.type === 'seat-block') {
      return acc + (item.capacity || (item.props?.rows || 1) * (item.props?.cols || 1));
    }
    if (item.type === 'seat') return acc + 1;
    if (item.type === 'table-round' || item.type === 'table-rect') {
      return acc + (item.capacity || item.props?.tableSeats || 8);
    }
    return acc;
  }, 0);

  const cameraCount = (blueprint.items || []).filter(i => i.type.startsWith('camera')).length;
  const speakerCount = (blueprint.items || []).filter(i => i.type === 'speaker' || i.type === 'subwoofer').length;
  const exitCount = (blueprint.items || []).filter(i => i.type === 'door-exit').length;

  const handleTitleChange = (e) => {
    setBlueprint(prev => ({ ...prev, title: e.target.value }));
  };

  const handleExportPNG = () => {
    if (svgRef?.current) {
      exportCanvasToImage(svgRef.current, `${blueprint.title || 'event-blueprint'}.png`);
      notify('Exported floor plan to High-Res PNG', 'success');
    }
    setExportMenuOpen(false);
  };

  const handleExportJSON = () => {
    exportBlueprintToJSON(blueprint);
    notify('Downloaded JSON CAD blueprint file', 'success');
    setExportMenuOpen(false);
  };

  const handlePrintManifest = async () => {
    try {
      const res = await fetch(`/api/blueprints/${blueprint.id || blueprint._id}/manifest`);
      let manifest = null;
      if (res.ok) {
        manifest = await res.json();
      }
      generatePrintableReport(blueprint, manifest);
      notify('Opened printable manifest sheet', 'info');
    } catch (e) {
      generatePrintableReport(blueprint, null);
    }
    setExportMenuOpen(false);
  };

  return (
    <header className="navbar">
      {/* ================= LEFT ZONE: Brand & Project Pill ================= */}
      <div className="navbar-left">
        <div className="brand-group" title="EventGrid Nodes Architecture">
          <div className="brand-badge">
            <LayoutGrid size={15} />
          </div>
          <span className="brand-name">EventGrid Nodes</span>
        </div>

        <div className="navbar-divider" />

        {/* Project Meta Editor Pill */}
        <div className="navbar-project-pill">
          <FolderOpen size={12} className="project-icon" />
          <input 
            type="text" 
            className="navbar-title-input" 
            value={blueprint.title} 
            onChange={handleTitleChange}
            placeholder="Blueprint Title..."
            title="Click to rename blueprint"
          />
          <span className="navbar-dim-tag">
            {blueprint.dimensions?.width}×{blueprint.dimensions?.height}m
          </span>
        </div>
      </div>

      {/* ================= CENTER ZONE: Live Telemetry Capsule ================= */}
      <div className="navbar-center">
        <div className="navbar-metrics-capsule">
          <div className="metric-pill-item" title={`${totalCapacity} Total Seats Capacity`}>
            <Users size={12} className="metric-icon" />
            <span className="metric-val">{totalCapacity}</span>
            <span className="metric-unit">Seats</span>
          </div>

          <div className="capsule-divider" />

          <div className="metric-pill-item" title={`${speakerCount} PA Speakers & Subwoofers`}>
            <Volume2 size={12} className="metric-icon" />
            <span className="metric-val">{speakerCount}</span>
            <span className="metric-unit">PA</span>
            <span className="capsule-subdot">•</span>
            <Video size={12} className="metric-icon" />
            <span className="metric-val">{cameraCount}</span>
            <span className="metric-unit">Cams</span>
          </div>

          <div className="capsule-divider" />

          <div className="metric-pill-item" title={`${exitCount} Emergency Exits (${exitCount >= 2 ? 'Compliant' : 'Deficit'})`}>
            <ShieldCheck 
              size={12} 
              className="metric-icon" 
              color={exitCount >= 2 ? 'var(--accent-emerald)' : 'var(--accent-danger)'} 
            />
            <span 
              className="metric-val" 
              style={{ color: exitCount >= 2 ? 'var(--accent-emerald)' : 'var(--accent-danger)' }}
            >
              {exitCount} Exits
            </span>
          </div>
        </div>
      </div>

      {/* ================= RIGHT ZONE: Avatars, Save & Share Pill ================= */}
      <div className="navbar-right">
        {/* Team Collaboration Avatars (Matches reference image) */}
        <div className="navbar-avatar-stack" title="4 Production Team Members Active">
          <div className="avatar-pile">
            <div className="avatar-chip" style={{ background: '#475569' }}>JD</div>
            <div className="avatar-chip" style={{ background: '#059669' }}>SA</div>
            <div className="avatar-chip" style={{ background: '#7c3aed' }}>MR</div>
          </div>
          <span className="avatar-count">+3</span>
        </div>

        {/* Database Status Micro-Badge */}
        <div 
          className="navbar-db-badge"
          title={dbStatus.message || `Database: ${dbStatus.mode}`}
        >
          <span 
            className="db-status-dot"
            style={{ backgroundColor: dbStatus.connected ? '#10b981' : '#f59e0b' }} 
          />
          <Database size={11} />
        </div>

        {/* Theme Switcher */}
        <button
          className="nav-icon-btn"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Studio' : 'Switch to Dark Obsidian'}
        >
          {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
        </button>

        {/* Save Button */}
        <button 
          className="btn btn-secondary" 
          onClick={saveBlueprint}
          disabled={isSaving}
          title="Save Blueprint (Ctrl+S)"
          style={{ height: 30, padding: '0 10px', fontSize: '0.74rem' }}
        >
          <Save size={12} />
          <span>{isSaving ? 'Saving...' : 'Save'}</span>
        </button>

        {/* High-Contrast Share / Export Pill (Matches user screenshot) */}
        <div style={{ position: 'relative' }}>
          <button 
            className="btn-share-pill" 
            onClick={() => setExportMenuOpen(!exportMenuOpen)}
            title="Share & Export Blueprint"
          >
            <Share2 size={12} />
            <span>Share</span>
            <ChevronDown size={10} />
          </button>

          {exportMenuOpen && (
            <div className="context-menu-popover" style={{ top: 'calc(100% + 8px)', right: 0 }}>
              <button className="dropdown-item" onClick={handleExportPNG}>
                <Download size={13} /> High-Res PNG Image
              </button>
              <button className="dropdown-item" onClick={handleExportJSON}>
                <FileText size={13} /> JSON CAD Blueprint
              </button>
              <button className="dropdown-item" onClick={handlePrintManifest}>
                <Printer size={13} /> Equipment Spec Sheet
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
