import React, { useState, useEffect } from 'react';
import { useBlueprint } from '../context/BlueprintContext';
import { X, Sparkles, Users, Video, Volume2, ArrowRight } from 'lucide-react';
import { defaultTemplates } from '../../../server/data/defaultTemplates.js';

export const TemplatesModal = () => {
  const { activeModal, setActiveModal, loadTemplate } = useBlueprint();
  const [templates, setTemplates] = useState(defaultTemplates);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const res = await fetch('/api/blueprints');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setTemplates(data);
          }
        }
      } catch (err) {
        // Keep defaultTemplates
      }
    };
    if (activeModal === 'templates') {
      fetchTemplates();
    }
  }, [activeModal]);

  if (activeModal !== 'templates') return null;

  const filtered = filter === 'All' 
    ? templates 
    : templates.filter(t => (t.category || '').toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="modal-overlay" onClick={() => setActiveModal(null)}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 760 }}>
        <div className="modal-header">
          <div className="modal-title">
            <Sparkles size={18} />
            Venue Blueprint Templates
          </div>
          <button className="btn-icon btn-ghost" onClick={() => setActiveModal(null)}>
            <X size={18} />
          </button>
        </div>

        {/* Filter categories */}
        <div style={{ padding: '10px 18px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', gap: 6, background: 'var(--bg-card)' }}>
          {['All', 'Keynote', 'Gala', 'Blank'].map(cat => (
            <button
              key={cat}
              className={`tool-tab ${filter === cat ? 'active' : ''}`}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="modal-body">
          <div className="template-grid">
            {filtered.map(tmpl => {
              const items = tmpl.items || [];
              const seatCount = items.reduce((acc, i) => {
                if (i.type === 'seat-block') return acc + (i.capacity || (i.props?.rows || 1) * (i.props?.cols || 1));
                if (i.type === 'table-round') return acc + (i.capacity || i.props?.tableSeats || 8);
                if (i.type === 'seat') return acc + 1;
                return acc;
              }, 0);
              const camCount = items.filter(i => i.type.startsWith('camera')).length;
              const spkCount = items.filter(i => i.type === 'speaker' || i.type === 'subwoofer').length;

              return (
                <div key={tmpl.id || tmpl._id} className="template-card" onClick={() => loadTemplate(tmpl)}>
                  <span className="template-badge">{tmpl.category || 'Preset'}</span>
                  <div style={{ fontSize: '0.94rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {tmpl.title}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                    {tmpl.venueName} &bull; {tmpl.dimensions?.width}m &times; {tmpl.dimensions?.height}m
                  </div>

                  <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: '4px 0', lineClamp: 2 }}>
                    {tmpl.notes || 'Full stage layout with AV, seating rows, and emergency egress corridors.'}
                  </p>

                  <div style={{ display: 'flex', gap: 12, marginTop: 'auto', paddingTop: 8, borderTop: '1px solid var(--border-subtle)', fontSize: '0.73rem', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Users size={12} /> {seatCount || tmpl.targetCapacity} seats
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Video size={12} /> {camCount} cams
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Volume2 size={12} /> {spkCount} PA
                    </span>
                  </div>

                  <button className="btn btn-secondary" style={{ marginTop: 6, width: '100%', fontSize: '0.76rem' }}>
                    Load Blueprint <ArrowRight size={12} />
                  </button>
                </div>
              );
            })}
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
