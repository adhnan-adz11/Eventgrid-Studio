import React, { useState } from 'react';
import { useBlueprint } from '../context/BlueprintContext';
import { 
  pxToMeters, 
  metersToPx,
  calculateAcousticCoverage
} from '../utils/geometry';
import { 
  RotateCw, 
  Trash2, 
  Copy, 
  ArrowUp, 
  ArrowDown, 
  Sliders, 
  CheckCircle2,
  CopyCheck,
  ChevronRight,
  ChevronLeft,
  Volume2,
  Radio,
  Zap
} from 'lucide-react';

export const InspectorPanel = ({ isCollapsed, onToggleCollapse }) => {
  const {
    blueprint,
    setBlueprint,
    selectedId,
    selectedItem,
    updateItem,
    duplicateItem,
    removeItem,
    rotateItem,
    bringToFront,
    sendToBack,
    notify
  } = useBlueprint();

  const [copiedLink, setCopiedLink] = useState(false);

  // Calculate live venue stats
  const totalSeats = (blueprint.items || []).reduce((acc, item) => {
    if (item.type === 'seat-block') {
      return acc + (item.capacity || (item.props?.rows || 1) * (item.props?.cols || 1));
    }
    if (item.type === 'seat') return acc + 1;
    if (item.type === 'table-round' || item.type === 'table-rect') {
      return acc + (item.capacity || item.props?.tableSeats || 8);
    }
    return acc;
  }, 0);

  const speakerCount = (blueprint.items || []).filter(i => i.type === 'speaker' || i.type === 'subwoofer').length;
  const cameraCount = (blueprint.items || []).filter(i => i.type.startsWith('camera')).length;
  const exitCount = (blueprint.items || []).filter(i => i.type === 'door-exit').length;
  const safetyPercentage = exitCount >= 2 ? 100 : Math.round((exitCount / 2) * 100);

  const handleDimensionChange = (field, meterVal) => {
    const num = Math.max(10, Math.min(100, Number(meterVal) || 20));
    setBlueprint(prev => ({
      ...prev,
      dimensions: {
        ...prev.dimensions,
        [field]: num
      }
    }));
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    notify('Project invite link copied to clipboard', 'info');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <>
      <aside className={`sidebar-inspector ${isCollapsed ? 'collapsed' : ''}`}>
        {/* Active Session Section (Matches reference image) */}
        <div className="inspector-session-card">
          <div className="session-header">
            <span>ACTIVE SESSION</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--accent-emerald)', fontSize: '0.68rem' }}>
              <span className="live-indicator-dot" />
              Live
            </span>
          </div>

          <div className="session-members-row">
            <div className="member-avatars">
              <div className="member-avatar" style={{ background: '#3b82f6' }}>AD</div>
              <div className="member-avatar" style={{ background: '#10b981' }}>SL</div>
              <div className="member-avatar" style={{ background: '#8b5cf6' }}>RK</div>
              <div className="member-avatar" style={{ background: '#f59e0b' }}>MT</div>
              <div className="member-avatar" style={{ background: '#64748b' }}>+2</div>
            </div>
            <span className="member-count-label">6 Members Active</span>
          </div>

          <div className="session-actions-row">
            <button className="btn-session-invite" onClick={() => notify('Collaboration invite sent to team', 'success')}>
              Invite
            </button>
            <button className="btn-session-copy" onClick={handleCopyLink}>
              {copiedLink ? <CopyCheck size={12} /> : null}
              {copiedLink ? 'Copied' : 'Copy Link'}
            </button>
          </div>
        </div>

        {/* Venue Generation Stats 2x2 Grid (Matches reference image) */}
        <div className="telemetry-stats-card">
          <div className="telemetry-title">GENERATION STATS</div>
          <div className="telemetry-grid">
            <div className="telemetry-stat-box">
              <span className="telemetry-val">{totalSeats.toLocaleString()}</span>
              <span className="telemetry-label">Audience Seats</span>
            </div>
            <div className="telemetry-stat-box">
              <span className="telemetry-val">{speakerCount * 2} kW</span>
              <span className="telemetry-label">PA Sound Array</span>
            </div>
            <div className="telemetry-stat-box">
              <span className="telemetry-val">{cameraCount} Cams</span>
              <span className="telemetry-label">Broadcast Optics</span>
            </div>
            <div className="telemetry-stat-box">
              <span className="telemetry-val" style={{ color: exitCount >= 2 ? 'var(--accent-emerald)' : 'var(--accent-danger)' }}>
                {safetyPercentage}%
              </span>
              <span className="telemetry-label">Egress Safety</span>
            </div>
          </div>
        </div>

        {/* Selected Item Properties / Venue Sizing */}
        <div className="inspector-body">
          {selectedItem ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.05em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  NODE PROPERTIES
                </span>
                <span style={{ fontSize: '0.65rem', background: 'rgba(255,255,255,0.08)', padding: '2px 6px', borderRadius: 4, fontFamily: 'var(--font-mono)' }}>
                  ID: {selectedItem.id.slice(0, 6)}
                </span>
              </div>

              {/* Element Label */}
              <div className="form-group">
                <label className="form-label">Element Label</label>
                <input
                  type="text"
                  className="form-input"
                  value={selectedItem.name || ''}
                  onChange={(e) => updateItem(selectedItem.id, { name: e.target.value })}
                />
              </div>

              {/* Coordinates X, Y */}
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Position X (m)</label>
                  <input
                    type="number"
                    step="0.5"
                    className="form-input mono"
                    value={pxToMeters(selectedItem.x)}
                    onChange={(e) => updateItem(selectedItem.id, { x: metersToPx(Number(e.target.value)) })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Position Y (m)</label>
                  <input
                    type="number"
                    step="0.5"
                    className="form-input mono"
                    value={pxToMeters(selectedItem.y)}
                    onChange={(e) => updateItem(selectedItem.id, { y: metersToPx(Number(e.target.value)) })}
                  />
                </div>
              </div>

              {/* Dimensions W, H */}
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Width (m)</label>
                  <input
                    type="number"
                    step="0.5"
                    className="form-input mono"
                    value={pxToMeters(selectedItem.width)}
                    onChange={(e) => updateItem(selectedItem.id, { width: Math.max(10, metersToPx(Number(e.target.value))) })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Depth (m)</label>
                  <input
                    type="number"
                    step="0.5"
                    className="form-input mono"
                    value={pxToMeters(selectedItem.height)}
                    onChange={(e) => updateItem(selectedItem.id, { height: Math.max(10, metersToPx(Number(e.target.value))) })}
                  />
                </div>
              </div>

              {/* Acoustic Power & Decibel Physics (Directional PA Speaker) */}
              {selectedItem.type === 'speaker' && (() => {
                const itemWatts = selectedItem.props?.watts || 1500;
                const itemSens = selectedItem.props?.sensitivity || 98;
                const itemTargetDb = selectedItem.props?.targetDb || 85;
                const itemAngle = selectedItem.props?.dispersionAngle !== undefined 
                  ? selectedItem.props?.dispersionAngle 
                  : (selectedItem.props?.soundAngle !== undefined ? selectedItem.props?.soundAngle : 90);

                const acoustics = calculateAcousticCoverage(itemWatts, itemSens, itemTargetDb, itemAngle);

                const updateAcousticProps = (newProps) => {
                  const updatedWatts = newProps.watts !== undefined ? newProps.watts : itemWatts;
                  const updatedSens = newProps.sensitivity !== undefined ? newProps.sensitivity : itemSens;
                  const updatedTarget = newProps.targetDb !== undefined ? newProps.targetDb : itemTargetDb;
                  const updatedAngle = newProps.dispersionAngle !== undefined ? newProps.dispersionAngle : itemAngle;

                  const recomputed = calculateAcousticCoverage(updatedWatts, updatedSens, updatedTarget, updatedAngle);

                  updateItem(selectedItem.id, {
                    props: {
                      ...selectedItem.props,
                      ...newProps,
                      watts: updatedWatts,
                      sensitivity: updatedSens,
                      targetDb: updatedTarget,
                      dispersionAngle: updatedAngle,
                      soundAngle: updatedAngle,
                      soundRange: recomputed.rangePx,
                      wattage: `${updatedWatts}W`
                    }
                  });
                };

                return (
                  <div className="acoustic-physics-card">
                    <div className="acoustic-card-header">
                      <div className="acoustic-card-title">
                        <Volume2 size={13} className="text-accent-primary" />
                        <span>ACOUSTIC SIMULATION</span>
                      </div>
                      <span className="acoustic-badge-pill">{acoustics.splAt1m} dB @ 1m</span>
                    </div>

                    {/* Watts Control */}
                    <div className="form-group" style={{ marginTop: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <label className="form-label">Amplifier Power</label>
                        <span className="mono-value-pill">{itemWatts} Watts</span>
                      </div>
                      <input
                        type="range"
                        min="100"
                        max="5000"
                        step="100"
                        className="form-slider"
                        value={itemWatts}
                        onChange={(e) => updateAcousticProps({ watts: Number(e.target.value) })}
                      />
                      <div className="preset-chips-row">
                        {[500, 1000, 1500, 2400, 3600].map(w => (
                          <button
                            key={w}
                            type="button"
                            className={`preset-chip ${itemWatts === w ? 'active' : ''}`}
                            onClick={() => updateAcousticProps({ watts: w })}
                          >
                            {w >= 1000 ? `${w / 1000}kW` : `${w}W`}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Decibels (Sensitivity & Cutoff) */}
                    <div className="form-row" style={{ marginTop: 8 }}>
                      <div className="form-group">
                        <label className="form-label">Sensitivity (1W/1m)</label>
                        <div className="input-suffix-wrapper">
                          <input
                            type="number"
                            min="80"
                            max="115"
                            className="form-input mono"
                            value={itemSens}
                            onChange={(e) => updateAcousticProps({ sensitivity: Number(e.target.value) })}
                          />
                          <span className="input-suffix">dB</span>
                        </div>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Coverage Floor</label>
                        <div className="input-suffix-wrapper">
                          <input
                            type="number"
                            min="65"
                            max="105"
                            className="form-input mono"
                            value={itemTargetDb}
                            onChange={(e) => updateAcousticProps({ targetDb: Number(e.target.value) })}
                          />
                          <span className="input-suffix">dB</span>
                        </div>
                      </div>
                    </div>

                    {/* Dispersion Angle */}
                    <div className="form-group" style={{ marginTop: 8 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <label className="form-label">Horizontal Dispersion</label>
                        <span className="mono-value-pill">{itemAngle}°</span>
                      </div>
                      <input
                        type="range"
                        min="30"
                        max="360"
                        step="15"
                        className="form-slider"
                        value={itemAngle}
                        onChange={(e) => updateAcousticProps({ dispersionAngle: Number(e.target.value) })}
                      />
                      <div className="preset-chips-row">
                        {[60, 90, 120, 180, 360].map(deg => (
                          <button
                            key={deg}
                            type="button"
                            className={`preset-chip ${itemAngle === deg ? 'active' : ''}`}
                            onClick={() => updateAcousticProps({ dispersionAngle: deg })}
                          >
                            {deg === 360 ? '360° Omni' : `${deg}°`}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Calculated Acoustic Footprint Telemetry */}
                    <div className="acoustic-telemetry-grid">
                      <div className="telemetry-cell">
                        <span className="telemetry-label">Throw Distance</span>
                        <span className="telemetry-number highlight">{acoustics.renderDistanceMeters}m</span>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">Coverage Area</span>
                        <span className="telemetry-number">~{acoustics.areaSqM} m²</span>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">95dB Concert</span>
                        <span className="telemetry-number">{acoustics.dist95m}m</span>
                      </div>
                      <div className="telemetry-cell">
                        <span className="telemetry-label">90dB Speech</span>
                        <span className="telemetry-number">{acoustics.dist90m}m</span>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Quick Actions */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 4 }}>
                <button
                  className="btn btn-secondary"
                  onClick={() => rotateItem(selectedItem.id, 15)}
                  title="Rotate +15°"
                  style={{ height: 28, fontSize: '0.72rem' }}
                >
                  <RotateCw size={12} /> Rotate 15°
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => duplicateItem(selectedItem.id)}
                  title="Duplicate Node"
                  style={{ height: 28, fontSize: '0.72rem' }}
                >
                  <Copy size={12} /> Duplicate
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <button
                  className="btn btn-secondary"
                  onClick={() => bringToFront(selectedItem.id)}
                  style={{ height: 28, fontSize: '0.72rem' }}
                >
                  <ArrowUp size={12} /> To Front
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => removeItem(selectedItem.id)}
                  style={{ height: 28, fontSize: '0.72rem', color: 'var(--accent-danger)' }}
                >
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Venue Hall Blueprint Sizing */}
              <div style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.05em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                VENUE ARCHITECTURE
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Hall Width (m)</label>
                  <input
                    type="number"
                    min="15"
                    max="100"
                    className="form-input mono"
                    value={blueprint.dimensions?.width || 40}
                    onChange={(e) => handleDimensionChange('width', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Hall Depth (m)</label>
                  <input
                    type="number"
                    min="10"
                    max="80"
                    className="form-input mono"
                    value={blueprint.dimensions?.height || 25}
                    onChange={(e) => handleDimensionChange('height', e.target.value)}
                  />
                </div>
              </div>

              <div style={{ padding: '8px 10px', background: 'rgba(0,0,0,0.25)', border: '1px solid var(--border-subtle)', borderRadius: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.71rem', color: 'var(--text-secondary)' }}>Total Venue Area</span>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                  {(blueprint.dimensions?.width || 40) * (blueprint.dimensions?.height || 25)} m²
                </span>
              </div>
            </>
          )}
        </div>

        {/* AI & Safety Pipeline Checklist (Direct match to reference image) */}
        <div className="pipeline-section">
          <div className="pipeline-title">AI & EVENT PIPELINE</div>
          <div className="pipeline-checklist">
            <div className="pipeline-item">
              <div className="pipeline-item-name">
                <span className="pipeline-dot" />
                <span>Stage Rigging</span>
              </div>
              <span className="pipeline-status-text">Ready</span>
            </div>
            <div className="pipeline-item">
              <div className="pipeline-item-name">
                <span className="pipeline-dot" />
                <span>Line-Array Audio</span>
              </div>
              <span className="pipeline-status-text">Optimal</span>
            </div>
            <div className="pipeline-item">
              <div className="pipeline-item-name">
                <span className="pipeline-dot" />
                <span>Broadcast Sightlines</span>
              </div>
              <span className="pipeline-status-text">Active</span>
            </div>
            <div className="pipeline-item">
              <div className="pipeline-item-name">
                <span className="pipeline-dot" style={{ background: exitCount >= 2 ? 'var(--accent-emerald)' : 'var(--accent-danger)' }} />
                <span>Egress Clearances</span>
              </div>
              <span className="pipeline-status-text" style={{ color: exitCount >= 2 ? 'var(--accent-emerald)' : 'var(--accent-danger)' }}>
                {exitCount >= 2 ? 'Passed' : 'Deficit'}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Floating Expand Toggle when collapsed */}
      {isCollapsed && (
        <button
          className="btn-icon"
          onClick={onToggleCollapse}
          title="Open Inspector Dock"
          style={{
            position: 'absolute',
            top: 74,
            right: 16,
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
          <ChevronLeft size={15} />
        </button>
      )}
    </>
  );
};
