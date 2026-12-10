import React, { useState } from 'react';
import { useBlueprint } from '../context/BlueprintContext';
import { X, Users, Sparkles } from 'lucide-react';

export const SeatGeneratorModal = () => {
  const { activeModal, setActiveModal, addItem, notify } = useBlueprint();

  const [layoutType, setLayoutType] = useState('theater');
  const [rows, setRows] = useState(6);
  const [cols, setCols] = useState(14);
  const [hasAisle, setHasAisle] = useState(true);
  const [tableCount, setTableCount] = useState(12);
  const [chairsPerTable, setChairsPerTable] = useState(8);

  if (activeModal !== 'seat-generator') return null;

  const totalSeats = layoutType === 'theater' 
    ? rows * cols 
    : layoutType === 'banquet' 
    ? tableCount * chairsPerTable 
    : rows * 4;

  const handleGenerate = () => {
    if (layoutType === 'theater') {
      if (hasAisle) {
        const halfCols = Math.floor(cols / 2);
        const blockW = halfCols * 18 + 20;
        const blockH = rows * 22 + 20;

        addItem({
          type: 'seat-block',
          name: `Auditorium Block (Left)`,
          x: 280,
          y: 350,
          width: blockW,
          height: blockH,
          color: '#2563eb',
          layer: 'seating',
          capacity: rows * halfCols,
          props: { rows, cols: halfCols, isVIP: false, spacing: 14 }
        });

        addItem({
          type: 'seat-block',
          name: `Auditorium Block (Right)`,
          x: 280 + blockW + 70,
          y: 350,
          width: blockW,
          height: blockH,
          color: '#2563eb',
          layer: 'seating',
          capacity: rows * (cols - halfCols),
          props: { rows, cols: cols - halfCols, isVIP: false, spacing: 14 }
        });
      } else {
        addItem({
          type: 'seat-block',
          name: `Auditorium Main Block`,
          x: 340,
          y: 350,
          width: cols * 18 + 20,
          height: rows * 22 + 20,
          color: '#2563eb',
          layer: 'seating',
          capacity: rows * cols,
          props: { rows, cols, isVIP: false, spacing: 14 }
        });
      }
    } else if (layoutType === 'banquet') {
      const colsInGrid = 4;
      const startX = 260;
      const startY = 320;
      const spacingX = 140;
      const spacingY = 120;

      for (let i = 0; i < tableCount; i++) {
        const colIdx = i % colsInGrid;
        const rowIdx = Math.floor(i / colsInGrid);
        addItem({
          type: 'table-round',
          name: `Table ${i + 1} (${chairsPerTable}-Top)`,
          x: startX + colIdx * spacingX,
          y: startY + rowIdx * spacingY,
          width: 80,
          height: 80,
          color: i < 2 ? '#b45309' : '#475569',
          layer: 'seating',
          capacity: chairsPerTable,
          props: { tableNum: i + 1, tableSeats: chairsPerTable, isVIP: i < 2 }
        });
      }
    } else if (layoutType === 'classroom') {
      for (let r = 0; r < rows; r++) {
        addItem({
          type: 'table-rect',
          name: `Classroom Row ${r + 1}`,
          x: 400,
          y: 300 + r * 65,
          width: 220,
          height: 45,
          color: '#2563eb',
          layer: 'seating',
          capacity: 4,
          props: { tableSeats: 4 }
        });
      }
    }

    notify(`Generated layout with ${totalSeats} seats`, 'success');
    setActiveModal(null);
  };

  return (
    <div className="modal-overlay" onClick={() => setActiveModal(null)}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 600 }}>
        <div className="modal-header">
          <div className="modal-title">
            <Users size={18} />
            Seating Layout Generator
          </div>
          <button className="btn-icon btn-ghost" onClick={() => setActiveModal(null)}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Seating Style Selector */}
          <div className="form-group">
            <label className="form-label">Arrangement Style</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
              <button
                className={`btn ${layoutType === 'theater' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setLayoutType('theater')}
              >
                Auditorium
              </button>
              <button
                className={`btn ${layoutType === 'banquet' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setLayoutType('banquet')}
              >
                Banquet Grid
              </button>
              <button
                className={`btn ${layoutType === 'classroom' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setLayoutType('classroom')}
              >
                Classroom
              </button>
            </div>
          </div>

          {/* Configuration Inputs */}
          {layoutType === 'theater' && (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Number of Rows</label>
                  <input
                    type="number"
                    min="2"
                    max="30"
                    className="form-input mono"
                    value={rows}
                    onChange={e => setRows(Number(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Seats per Row</label>
                  <input
                    type="number"
                    min="4"
                    max="40"
                    className="form-input mono"
                    value={cols}
                    onChange={e => setCols(Number(e.target.value))}
                  />
                </div>
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.78rem', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                <input
                  type="checkbox"
                  checked={hasAisle}
                  onChange={e => setHasAisle(e.target.checked)}
                />
                Include Center Egress Aisle (2.5m)
              </label>
            </>
          )}

          {layoutType === 'banquet' && (
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Number of Tables</label>
                <input
                  type="number"
                  min="2"
                  max="40"
                  className="form-input mono"
                  value={tableCount}
                  onChange={e => setTableCount(Number(e.target.value))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Chairs Per Table</label>
                <select
                  className="form-select mono"
                  value={chairsPerTable}
                  onChange={e => setChairsPerTable(Number(e.target.value))}
                >
                  <option value="6">6 Seats</option>
                  <option value="8">8 Seats (Standard Gala)</option>
                  <option value="10">10 Seats (Spacious)</option>
                  <option value="12">12 Seats (VIP Gala)</option>
                </select>
              </div>
            </div>
          )}

          {layoutType === 'classroom' && (
            <div className="form-group">
              <label className="form-label">Number of Classroom Rows</label>
              <input
                type="number"
                min="2"
                max="20"
                className="form-input mono"
                value={rows}
                onChange={e => setRows(Number(e.target.value))}
              />
            </div>
          )}

          {/* Clean Summary Card */}
          <div style={{ padding: 12, background: 'var(--bg-card)', borderRadius: 6, border: '1px solid var(--border-subtle)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Total Audience Capacity</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                {totalSeats} Attendees
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Aisle & Egress Status</div>
              <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--accent-emerald)', marginTop: 4 }}>
                {hasAisle ? '✔ 2.5m Aisle Compliant' : 'Unified Block'}
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setActiveModal(null)}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleGenerate}>
            <Sparkles size={14} />
            Generate Seating
          </button>
        </div>
      </div>
    </div>
  );
};
