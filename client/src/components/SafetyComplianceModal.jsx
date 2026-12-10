import React from 'react';
import { useBlueprint } from '../context/BlueprintContext';
import { X, ShieldCheck, AlertTriangle, CheckCircle, Flame, DoorOpen } from 'lucide-react';
import { checkExitBlockages } from '../utils/geometry';

export const SafetyComplianceModal = () => {
  const { activeModal, setActiveModal, blueprint, setSelectedId } = useBlueprint();

  if (activeModal !== 'safety') return null;

  const items = blueprint.items || [];
  const exits = items.filter(i => i.type === 'door-exit');
  const fireExtinguishers = items.filter(i => i.type === 'fire-extinguisher');

  const totalCapacity = items.reduce((acc, i) => {
    if (i.type === 'seat-block') return acc + (i.capacity || (i.props?.rows || 1) * (i.props?.cols || 1));
    if (i.type === 'table-round') return acc + (i.capacity || i.props?.tableSeats || 8);
    if (i.type === 'seat') return acc + 1;
    return acc;
  }, 0);

  const warnings = checkExitBlockages(items);

  const recommendedExits = Math.max(2, Math.ceil(totalCapacity / 250));
  const hasSufficientExits = exits.length >= (totalCapacity > 50 ? 2 : 1);
  const hasExtinguishers = fireExtinguishers.length >= 2;
  const noBlockages = warnings.length === 0;

  let score = 100;
  if (!hasSufficientExits) score -= 30;
  if (!noBlockages) score -= warnings.length * 15;
  if (!hasExtinguishers) score -= 15;
  score = Math.max(20, Math.min(100, score));

  return (
    <div className="modal-overlay" onClick={() => setActiveModal(null)}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 640 }}>
        <div className="modal-header">
          <div className="modal-title">
            <ShieldCheck size={18} />
            Life Safety & Egress Compliance
          </div>
          <button className="btn-icon btn-ghost" onClick={() => setActiveModal(null)}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Score Header */}
          <div 
            style={{
              padding: 14,
              borderRadius: 8,
              background: 'var(--bg-card)',
              border: `1px solid ${score >= 85 ? 'var(--accent-emerald)' : 'var(--accent-danger)'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: score >= 85 ? 'var(--accent-emerald)' : 'var(--accent-danger)' }}>
                {score >= 85 ? 'Compliant & Approved' : 'Code Deficiencies Detected'}
              </div>
              <div style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: 2 }}>
                {blueprint.title} &bull; {blueprint.venueName}
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: score >= 85 ? 'var(--accent-emerald)' : 'var(--accent-danger)' }}>
                {score}%
              </div>
              <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)' }}>Safety Index</div>
            </div>
          </div>

          {/* Audit Checklist */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {/* 1. Exit Door Count */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 10, background: 'var(--bg-card)', borderRadius: 6, border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <DoorOpen size={16} color="var(--text-secondary)" />
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>Emergency Fire Exit Doors</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    Standard: Minimum {recommendedExits} exits for {totalCapacity} occupants
                  </div>
                </div>
              </div>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: hasSufficientExits ? 'var(--accent-emerald)' : 'var(--accent-danger)' }}>
                {exits.length} Available {hasSufficientExits ? '✔' : '⚠ Deficit'}
              </span>
            </div>

            {/* 2. Obstruction & Buffer Checks */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 10, background: 'var(--bg-card)', borderRadius: 6, border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                {noBlockages ? <CheckCircle size={16} color="var(--accent-emerald)" /> : <AlertTriangle size={16} color="var(--accent-danger)" />}
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>Exit Door Clearance Zones (3m Buffer)</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    Corridors & egress pathways must remain clear
                  </div>
                </div>
              </div>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: noBlockages ? 'var(--accent-emerald)' : 'var(--accent-danger)' }}>
                {noBlockages ? 'Clear ✔' : `${warnings.length} Blockages Found`}
              </span>
            </div>

            {/* If blockages found */}
            {warnings.length > 0 && (
              <div style={{ padding: 10, background: 'var(--accent-danger-subtle)', borderRadius: 6, border: '1px solid rgba(220, 38, 38, 0.3)', display: 'flex', flexDirection: 'column', gap: 5 }}>
                <div style={{ fontSize: '0.73rem', fontWeight: 600, color: 'var(--accent-danger)' }}>
                  Active Obstruction Violations:
                </div>
                {warnings.map((w, idx) => (
                  <div key={idx} style={{ fontSize: '0.73rem', color: 'var(--text-primary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>&bull; "{w.blockingItemName}" encroaches on "{w.exitName}"</span>
                    <button 
                      className="btn btn-ghost" 
                      style={{ fontSize: '0.7rem', padding: '1px 6px', color: 'var(--accent-primary)' }}
                      onClick={() => {
                        setSelectedId(w.blockingItemId);
                        setActiveModal(null);
                      }}
                    >
                      Select Object
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* 3. Fire Extinguishers */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 10, background: 'var(--bg-card)', borderRadius: 6, border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <Flame size={16} color="var(--accent-stage)" />
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>Fire Extinguisher & First Aid Points</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    Standard: Accessible safety points along perimeter
                  </div>
                </div>
              </div>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: hasExtinguishers ? 'var(--accent-emerald)' : 'var(--accent-stage)' }}>
                {fireExtinguishers.length} Installed {hasExtinguishers ? '✔' : '⚠ Recommend More'}
              </span>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setActiveModal(null)}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
