import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useBlueprint } from '../context/BlueprintContext';
import { 
  snapToGrid, 
  pxToMeters, 
  metersToPx, 
  getCameraFovPath, 
  getSoundCoveragePath, 
  getSoundArcPath,
  calculateAcousticCoverage,
  generateSeatingGrid, 
  generateRoundTableChairs,
  getEnclosingBounds,
  rectsIntersect,
  findSmartGuideAlignments,
  checkExitBlockages
} from '../utils/geometry';
import { 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  ArrowUp, 
  ArrowDown, 
  Copy, 
  Trash2, 
  RotateCw 
} from 'lucide-react';

export const BlueprintCanvas = ({ svgRef }) => {
  const {
    blueprint,
    selectedIds,
    selectedId,
    selectItem,
    selectMultiple,
    deselectAll,
    activeTool,
    zoom,
    setZoom,
    panOffset,
    setPanOffset,
    snapGrid,
    gridSize,
    showAcoustics,
    showCameraFov,
    showSafetyClearance,
    showDimensions,
    showSignalWires,
    updateItem,
    updateMultipleItems,
    nudgeSelected,
    duplicateItem,
    removeItem,
    rotateItem,
    bringToFront,
    sendToBack,
    zoomToFit
  } = useBlueprint();

  const viewportRef = useRef(null);

  // Interaction modes
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  // Marquee Selection state
  const [isMarquee, setIsMarquee] = useState(false);
  const [marqueeStart, setMarqueeStart] = useState({ x: 0, y: 0 });
  const [marqueeRect, setMarqueeRect] = useState(null);

  // Dragging items state
  const [isDraggingItems, setIsDraggingItems] = useState(false);
  const [dragStartPoint, setDragStartPoint] = useState({ x: 0, y: 0 });
  const [initialItemsPositions, setInitialItemsPositions] = useState({});

  // Resizing state
  const [resizeHandle, setResizeHandle] = useState(null);
  const [resizeInitial, setResizeInitial] = useState(null);

  // Rotating state
  const [isRotating, setIsRotating] = useState(false);
  const [rotateCenter, setRotateCenter] = useState({ x: 0, y: 0 });
  const [rotateInitialAngle, setRotateInitialAngle] = useState(0);

  // Smart Guides state
  const [activeGuides, setActiveGuides] = useState([]);

  // Hover coordinate HUD
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0, meterX: '0.0', meterY: '0.0' });

  // Context Menu state
  const [contextMenu, setContextMenu] = useState(null);

  // Exit obstruction warnings
  const exitWarnings = checkExitBlockages(blueprint.items || []);
  const obstructedExitIds = exitWarnings.map(w => w.exitId);

  // Room Frame Dimensions
  const roomWidth = (blueprint.dimensions?.width || 40) * 25;
  const roomHeight = (blueprint.dimensions?.height || 25) * 25;

  const selectedItems = (blueprint.items || []).filter(i => selectedIds.includes(i.id));
  const boundingBox = getEnclosingBounds(selectedItems);

  // Convert screen coordinates to canvas room space
  const screenToCanvasCoords = useCallback((screenX, screenY) => {
    if (!viewportRef.current) return { x: 0, y: 0 };
    const rect = viewportRef.current.getBoundingClientRect();
    const x = (screenX - rect.left - panOffset.x) / zoom;
    const y = (screenY - rect.top - panOffset.y) / zoom;
    return { x, y };
  }, [panOffset, zoom]);

  // Spacebar tracking for Figma-style panning
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      if (e.code === 'Space' && !e.repeat) {
        setIsSpacePressed(true);
      }
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code) && selectedIds.length > 0) {
        e.preventDefault();
        const step = e.shiftKey ? 25 : 5;
        let dx = 0;
        let dy = 0;
        if (e.code === 'ArrowLeft') dx = -step;
        if (e.code === 'ArrowRight') dx = step;
        if (e.code === 'ArrowUp') dy = -step;
        if (e.code === 'ArrowDown') dy = step;
        nudgeSelected(dx, dy);
      }
    };

    const handleKeyUp = (e) => {
      if (e.code === 'Space') {
        setIsSpacePressed(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [selectedIds, nudgeSelected]);

  // Close context menu on outside click
  useEffect(() => {
    const closeMenu = () => setContextMenu(null);
    window.addEventListener('click', closeMenu);
    return () => window.removeEventListener('click', closeMenu);
  }, []);

  // Trackpad 2-finger Pan & Ctrl-Wheel Zoom
  const handleWheel = (e) => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) {
      const zoomFactor = -e.deltaY * 0.003;
      const newZoom = Math.min(3.0, Math.max(0.2, Number((zoom + zoomFactor).toFixed(2))));
      if (viewportRef.current) {
        const rect = viewportRef.current.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const scaleChange = newZoom / zoom;
        setPanOffset({
          x: mouseX - (mouseX - panOffset.x) * scaleChange,
          y: mouseY - (mouseY - panOffset.y) * scaleChange
        });
      }
      setZoom(newZoom);
    } else {
      setPanOffset(prev => ({
        x: prev.x - e.deltaX,
        y: prev.y - e.deltaY
      }));
    }
  };

  const handleCanvasMouseDown = (e) => {
    if (e.button === 2) return;

    if (e.button === 1 || isSpacePressed || activeTool === 'pan') {
      setIsPanning(true);
      setPanStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
      return;
    }

    if (e.target === viewportRef.current || e.target.classList?.contains('blueprint-stage-wrapper') || e.target.tagName === 'svg') {
      if (!e.shiftKey) {
        deselectAll();
      }
      setIsMarquee(true);
      const coords = screenToCanvasCoords(e.clientX, e.clientY);
      setMarqueeStart(coords);
      setMarqueeRect({ x: coords.x, y: coords.y, width: 0, height: 0 });
    }
  };

  const handleItemMouseDown = (e, item) => {
    if (e.button === 2) return;
    e.stopPropagation();

    if (isSpacePressed || activeTool === 'pan') {
      setIsPanning(true);
      setPanStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
      return;
    }

    if (e.shiftKey) {
      selectItem(item.id, true);
    } else {
      if (!selectedIds.includes(item.id)) {
        selectItem(item.id, false);
      }
    }

    setIsDraggingItems(true);
    const coords = screenToCanvasCoords(e.clientX, e.clientY);
    setDragStartPoint(coords);

    const positions = {};
    const itemsToMove = selectedIds.includes(item.id) 
      ? blueprint.items.filter(i => selectedIds.includes(i.id))
      : [item];
    itemsToMove.forEach(i => {
      positions[i.id] = { x: i.x, y: i.y };
    });
    setInitialItemsPositions(positions);
  };

  const handleResizeStart = (e, handle) => {
    e.stopPropagation();
    setResizeHandle(handle);
    const coords = screenToCanvasCoords(e.clientX, e.clientY);
    setResizeInitial({
      mouseCoords: coords,
      bounds: { ...boundingBox },
      item: selectedItems[0]
    });
  };

  const handleRotateStart = (e) => {
    e.stopPropagation();
    if (!boundingBox) return;
    setIsRotating(true);
    const cx = boundingBox.x + boundingBox.width / 2;
    const cy = boundingBox.y + boundingBox.height / 2;
    setRotateCenter({ x: cx, y: cy });

    const coords = screenToCanvasCoords(e.clientX, e.clientY);
    const angleRad = Math.atan2(coords.y - cy, coords.x - cx);
    setRotateInitialAngle(angleRad * (180 / Math.PI) - (selectedItems[0]?.rotation || 0));
  };

  const handleMouseMove = (e) => {
    const coords = screenToCanvasCoords(e.clientX, e.clientY);
    setCursorPos({
      x: Math.round(coords.x),
      y: Math.round(coords.y),
      meterX: pxToMeters(coords.x),
      meterY: pxToMeters(coords.y)
    });

    if (isPanning) {
      setPanOffset({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y
      });
      return;
    }

    if (isMarquee && marqueeStart) {
      const cur = screenToCanvasCoords(e.clientX, e.clientY);
      const rect = {
        x: Math.min(marqueeStart.x, cur.x),
        y: Math.min(marqueeStart.y, cur.y),
        width: Math.abs(cur.x - marqueeStart.x),
        height: Math.abs(cur.y - marqueeStart.y)
      };
      setMarqueeRect(rect);

      const intersectedIds = (blueprint.items || []).filter(item => {
        const itemRect = { x: item.x, y: item.y, width: item.width, height: item.height };
        return rectsIntersect(rect, itemRect);
      }).map(i => i.id);

      selectMultiple(intersectedIds);
      return;
    }

    if (isDraggingItems && dragStartPoint) {
      let dx = coords.x - dragStartPoint.x;
      let dy = coords.y - dragStartPoint.y;

      if (selectedItems.length === 1) {
        const target = selectedItems[0];
        const prospective = {
          ...target,
          x: (initialItemsPositions[target.id]?.x || target.x) + dx,
          y: (initialItemsPositions[target.id]?.y || target.y) + dy
        };
        const { guides, snapX, snapY } = findSmartGuideAlignments(
          prospective, 
          blueprint.items || [], 
          roomWidth, 
          roomHeight, 
          8
        );
        setActiveGuides(guides);

        if (snapX !== null) dx = snapX - (initialItemsPositions[target.id]?.x || target.x);
        if (snapY !== null) dy = snapY - (initialItemsPositions[target.id]?.y || target.y);
      } else {
        setActiveGuides([]);
      }

      if (snapGrid && selectedItems.length > 1) {
        dx = snapToGrid(dx, gridSize);
        dy = snapToGrid(dy, gridSize);
      }

      const updates = {};
      Object.keys(initialItemsPositions).forEach(id => {
        const init = initialItemsPositions[id];
        updates[id] = {
          x: Math.max(0, Math.min(roomWidth - 20, init.x + dx)),
          y: Math.max(0, Math.min(roomHeight - 20, init.y + dy))
        };
      });
      updateMultipleItems(updates);
      return;
    }

    if (resizeHandle && resizeInitial && selectedItems.length === 1) {
      const item = selectedItems[0];
      const cur = coords;
      const start = resizeInitial.mouseCoords;
      const b = resizeInitial.bounds;
      const dx = cur.x - start.x;
      const dy = cur.y - start.y;

      let newX = b.x;
      let newY = b.y;
      let newW = b.width;
      let newH = b.height;

      if (resizeHandle.includes('e')) newW = Math.max(15, b.width + dx);
      if (resizeHandle.includes('s')) newH = Math.max(15, b.height + dy);
      if (resizeHandle.includes('w')) {
        const w = Math.max(15, b.width - dx);
        newX = b.x + (b.width - w);
        newW = w;
      }
      if (resizeHandle.includes('n')) {
        const h = Math.max(15, b.height - dy);
        newY = b.y + (b.height - h);
        newH = h;
      }

      if (snapGrid) {
        newW = snapToGrid(newW, 10);
        newH = snapToGrid(newH, 10);
      }

      updateItem(item.id, { x: newX, y: newY, width: newW, height: newH });
      return;
    }

    if (isRotating && selectedItems.length === 1) {
      const item = selectedItems[0];
      const angleRad = Math.atan2(coords.y - rotateCenter.y, coords.x - rotateCenter.x);
      let deg = angleRad * (180 / Math.PI) - rotateInitialAngle;
      if (e.shiftKey) deg = Math.round(deg / 15) * 15;
      deg = (deg % 360 + 360) % 360;
      updateItem(item.id, { rotation: Math.round(deg) });
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
    setIsMarquee(false);
    setMarqueeRect(null);
    setIsDraggingItems(false);
    setResizeHandle(null);
    setResizeInitial(null);
    setIsRotating(false);
    setActiveGuides([]);
  };

  const handleContextMenu = (e, item) => {
    e.preventDefault();
    if (item && !selectedIds.includes(item.id)) {
      selectItem(item.id);
    }
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      itemId: item ? item.id : null
    });
  };

  // Render individual Blueprint Item
  const renderItem = (item) => {
    const isSelected = selectedIds.includes(item.id);
    const isObstructed = obstructedExitIds.includes(item.id);

    const layer = (blueprint.layers || []).find(l => l.id === item.layer);
    if (layer && !layer.visible) return null;

    const cx = item.x + item.width / 2;
    const cy = item.y + item.height / 2;
    const transform = `rotate(${item.rotation || 0} ${cx} ${cy})`;

    return (
      <g
        key={item.id}
        id={`item-${item.id}`}
        transform={transform}
        onMouseDown={(e) => handleItemMouseDown(e, item)}
        onContextMenu={(e) => handleContextMenu(e, item)}
        style={{ cursor: isSpacePressed ? 'grab' : 'pointer' }}
      >
        {/* Optical & Acoustic Simulation Overlays with Feather Dotted Boundaries */}
        {showCameraFov && item.type.startsWith('camera') && (() => {
          const fovAngle = item.props?.fovAngle || 60;
          const fovRange = item.props?.fovRange || 350;
          const fovPath = getCameraFovPath(cx, cy, item.rotation || 0, fovAngle, fovRange);
          return (
            <g pointerEvents="none" className="camera-fov-layer">
              <path d={fovPath} fill="url(#grad-camera-feather)" />
              {/* Feathered Dotted Border Lines */}
              <path
                d={fovPath}
                fill="none"
                stroke="#34d399"
                strokeWidth="5"
                strokeDasharray="2 6"
                strokeLinecap="round"
                opacity="0.3"
                filter="url(#feather-blur-wide)"
              />
              <path
                d={fovPath}
                fill="none"
                stroke="#10b981"
                strokeWidth="2"
                strokeDasharray="3 5"
                strokeLinecap="round"
                opacity="0.75"
                filter="url(#feather-glow)"
              />
              <path
                d={fovPath}
                fill="none"
                stroke="#d1fae5"
                strokeWidth="1.2"
                strokeDasharray="2 4"
                strokeLinecap="round"
                opacity="0.95"
              />
              {/* Optics Badge */}
              <g transform={`translate(${cx}, ${cy - 16})`}>
                <rect x="-60" y="-18" width="120" height="18" rx="9" fill="rgba(6, 20, 14, 0.85)" stroke="#10b981" strokeWidth="0.8" />
                <text x="0" y="-6" textAnchor="middle" fill="#a7f3d0" fontSize="8.5" fontWeight="600" fontFamily="var(--font-mono)">
                  FOV {fovAngle}° • {pxToMeters(fovRange)}m Optics
                </text>
              </g>
            </g>
          );
        })()}

        {/* Directional PA Acoustic Coverage with Feather Dotted Boundary */}
        {showAcoustics && item.type === 'speaker' && (() => {
          const watts = item.props?.watts || 1500;
          const sens = item.props?.sensitivity || 98;
          const targetDb = item.props?.targetDb || 85;
          const dispersionAngle = item.props?.dispersionAngle !== undefined 
            ? item.props?.dispersionAngle 
            : (item.props?.soundAngle !== undefined ? item.props?.soundAngle : 90);

          const acoustics = calculateAcousticCoverage(watts, sens, targetDb, dispersionAngle);
          const soundPath = getSoundCoveragePath(cx, cy, item.rotation || 0, dispersionAngle, acoustics.rangePx);
          const colorHalo = '#0284c7';
          const colorGlow = '#0ea5e9';
          const colorDotted = '#bae6fd';

          return (
            <g pointerEvents="none" className="acoustic-coverage-layer">
              {/* Layer 1: Feathered Gradient Dispersion Cone */}
              <path d={soundPath} fill="url(#grad-acoustic-feather)" />

              {/* Layer 2: Outer Feathered Blurred Halo for Dotted Boundary */}
              <path
                d={soundPath}
                fill="none"
                stroke={colorHalo}
                strokeWidth="5"
                strokeDasharray="2 7"
                strokeLinecap="round"
                opacity="0.3"
                filter="url(#feather-blur-wide)"
              />

              {/* Layer 3: Middle Feather Glow Dotted Line */}
              <path
                d={soundPath}
                fill="none"
                stroke={colorGlow}
                strokeWidth="2.2"
                strokeDasharray="3 6"
                strokeLinecap="round"
                opacity="0.75"
                filter="url(#feather-glow)"
              />

              {/* Layer 4: Sharp Core Feather Dotted Line */}
              <path
                d={soundPath}
                fill="none"
                stroke={colorDotted}
                strokeWidth="1.2"
                strokeDasharray="2 5"
                strokeLinecap="round"
                opacity="0.95"
              />

              {/* Directional PA Decibel Arc Contours */}
              {acoustics.dist95Px > 15 && acoustics.dist95Px < acoustics.rangePx && (
                <path
                  d={getSoundArcPath(cx, cy, item.rotation || 0, dispersionAngle, acoustics.dist95Px)}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="1"
                  strokeDasharray="2 5"
                  strokeLinecap="round"
                  opacity="0.5"
                  filter="url(#feather-glow)"
                />
              )}
              {acoustics.dist90Px > 25 && acoustics.dist90Px < acoustics.rangePx && (
                <path
                  d={getSoundArcPath(cx, cy, item.rotation || 0, dispersionAngle, acoustics.dist90Px)}
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth="1"
                  strokeDasharray="2 6"
                  strokeLinecap="round"
                  opacity="0.45"
                  filter="url(#feather-glow)"
                />
              )}

              {/* Acoustic Specs Feather HUD Chip (Watts, Max SPL, Throw in meters) */}
              <g transform={`translate(${cx}, ${cy - 16})`}>
                <rect
                  x="-75"
                  y="-18"
                  width="150"
                  height="18"
                  rx="9"
                  fill="rgba(8, 14, 24, 0.88)"
                  stroke={colorGlow}
                  strokeWidth="0.8"
                  filter="url(#feather-glow)"
                />
                <text
                  x="0"
                  y="-6"
                  textAnchor="middle"
                  fill="#f0f9ff"
                  fontSize="8.5"
                  fontWeight="600"
                  fontFamily="var(--font-mono)"
                >
                  {watts}W • {acoustics.splAt1m}dB SPL • {acoustics.renderDistanceMeters}m
                </text>
              </g>
            </g>
          );
        })()}

        {showSafetyClearance && item.type === 'door-exit' && (() => {
          const rx = item.x - 30;
          const ry = item.y - 30;
          const rw = item.width + 60;
          const rh = item.height + 60;
          const strokeColor = isObstructed ? '#ef4444' : '#10b981';
          const gradFill = isObstructed ? 'url(#grad-safety-blocked)' : 'url(#grad-safety-feather)';

          return (
            <g pointerEvents="none" className="safety-clearance-layer">
              <rect x={rx} y={ry} width={rw} height={rh} rx="6" fill={gradFill} />
              {/* Feathered Dotted Safety Halo */}
              <rect
                x={rx}
                y={ry}
                width={rw}
                height={rh}
                rx="6"
                fill="none"
                stroke={strokeColor}
                strokeWidth="5"
                strokeDasharray="2 6"
                strokeLinecap="round"
                opacity="0.3"
                filter="url(#feather-blur-wide)"
              />
              <rect
                x={rx}
                y={ry}
                width={rw}
                height={rh}
                rx="6"
                fill="none"
                stroke={strokeColor}
                strokeWidth="2"
                strokeDasharray="3 5"
                strokeLinecap="round"
                opacity="0.75"
                filter="url(#feather-glow)"
              />
              <rect
                x={rx}
                y={ry}
                width={rw}
                height={rh}
                rx="6"
                fill="none"
                stroke={isObstructed ? '#fee2e2' : '#d1fae5'}
                strokeWidth="1.2"
                strokeDasharray="2 4"
                strokeLinecap="round"
                opacity="0.95"
              />
            </g>
          );
        })()}

        {/* STAGES */}
        {item.type === 'stage' && (
          <g>
            <rect
              x={item.x}
              y={item.y}
              width={item.width}
              height={item.height}
              rx={item.props?.shape === 'curved-front' ? 8 : 2}
              fill="#181820"
              stroke="#d97706"
              strokeWidth="1.5"
            />
            <line x1={item.x + 8} y1={item.y + item.height - 10} x2={item.x + item.width - 8} y2={item.y + item.height - 10} stroke="#d97706" strokeWidth="1" opacity="0.5" />
            <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill="#f4f4f7" fontSize="11" fontWeight="700">
              {item.name}
            </text>
            <text x={cx} y={cy + 15} textAnchor="middle" dominantBaseline="middle" fill="#9ca3af" fontSize="8" fontFamily="var(--font-mono)">
              {item.props?.elevation || '1.2m'} Elev &bull; {pxToMeters(item.width)}m &times; {pxToMeters(item.height)}m
            </text>
          </g>
        )}

        {/* LED WALL */}
        {item.type === 'led-wall' && (
          <g>
            <rect
              x={item.x}
              y={item.y}
              width={item.width}
              height={item.height}
              rx="2"
              fill="#0d0d12"
              stroke="#64748b"
              strokeWidth="1.5"
            />
            <line x1={item.x} y1={cy} x2={item.x + item.width} y2={cy} stroke="#3b82f6" strokeWidth="1" strokeDasharray="3 3" />
            <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="9" fontWeight="600">
              LED VIDEO WALL &bull; {item.props?.resolution || '4K'}
            </text>
          </g>
        )}

        {/* SEATING BLOCK */}
        {item.type === 'seat-block' && (() => {
          const rows = item.props?.rows || 5;
          const cols = item.props?.cols || 10;
          const { seats } = generateSeatingGrid(rows, cols, 10, 10, 5, 8);
          const isVIP = item.props?.isVIP;

          return (
            <g>
              <rect
                x={item.x}
                y={item.y}
                width={item.width}
                height={item.height}
                rx="4"
                fill={isVIP ? 'rgba(139, 92, 246, 0.08)' : 'rgba(99, 102, 241, 0.06)'}
                stroke={isVIP ? '#8b5cf6' : '#6366f1'}
                strokeWidth="1.2"
              />
              {seats.map((seat, idx) => (
                <rect
                  key={idx}
                  x={item.x + seat.relX + 10}
                  y={item.y + seat.relY + 10}
                  width={seat.width}
                  height={seat.height}
                  rx="2"
                  fill={isVIP ? '#8b5cf6' : '#6366f1'}
                  opacity="0.85"
                />
              ))}
              <text x={cx} y={item.y + item.height - 8} textAnchor="middle" fill="#9ca3af" fontSize="8" fontWeight="600">
                {item.name} &bull; {rows * cols} Seats
              </text>
            </g>
          );
        })()}

        {/* ROUND BANQUET TABLE */}
        {item.type === 'table-round' && (() => {
          const chairs = generateRoundTableChairs(item.capacity || 8, item.width / 2, 6);
          const isVIP = item.props?.isVIP;
          const r = item.width / 2;

          return (
            <g>
              {chairs.map((chair, idx) => (
                <circle
                  key={idx}
                  cx={cx + chair.x}
                  cy={cy + chair.y}
                  r={4.5}
                  fill={isVIP ? '#d97706' : '#9ca3af'}
                  stroke="#334155"
                  strokeWidth="1"
                />
              ))}
              <circle
                cx={cx}
                cy={cy}
                r={r - 10}
                fill="#181820"
                stroke={isVIP ? '#d97706' : '#475569'}
                strokeWidth="1.2"
              />
              <text x={cx} y={cy - 2} textAnchor="middle" dominantBaseline="middle" fill="#f4f4f7" fontSize="9" fontWeight="700">
                T-{item.props?.tableNum || '1'}
              </text>
              <text x={cx} y={cy + 8} textAnchor="middle" fill="#9ca3af" fontSize="7" fontWeight="500">
                {item.props?.tableSeats || 8}pax
              </text>
            </g>
          );
        })()}

        {/* RECTANGULAR TABLE */}
        {item.type === 'table-rect' && (
          <g>
            <rect
              x={item.x}
              y={item.y}
              width={item.width}
              height={item.height}
              rx="3"
              fill="#181820"
              stroke="#6366f1"
              strokeWidth="1.2"
            />
            <circle cx={item.x + 20} cy={item.y - 5} r={4.5} fill="#9ca3af" />
            <circle cx={item.x + item.width / 2} cy={item.y - 5} r={4.5} fill="#9ca3af" />
            <circle cx={item.x + item.width - 20} cy={item.y - 5} r={4.5} fill="#9ca3af" />
            <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill="#f4f4f7" fontSize="9" fontWeight="600">
              {item.name}
            </text>
          </g>
        )}

        {/* INDIVIDUAL SEAT */}
        {item.type === 'seat' && (
          <g>
            <circle
              cx={cx}
              cy={cy}
              r={item.width / 2}
              fill="#8b5cf6"
              stroke="#a78bfa"
              strokeWidth="1.2"
            />
            <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill="#ffffff" fontSize="8" fontWeight="700">
              S
            </text>
          </g>
        )}

        {/* SPEAKERS & SUBWOOFERS */}
        {item.type === 'speaker' && (
          <g>
            <rect
              x={item.x}
              y={item.y}
              width={item.width}
              height={item.height}
              rx="2"
              fill="#181820"
              stroke="#6366f1"
              strokeWidth="1.2"
            />
            <circle cx={cx} cy={cy - 4} r={item.width / 4} fill="#0d0d12" stroke="#6366f1" strokeWidth="0.8" />
            <circle cx={cx} cy={cy + 6} r={item.width / 3.2} fill="#0d0d12" stroke="#6366f1" strokeWidth="0.8" />
            <text x={cx} y={item.y - 4} textAnchor="middle" fill="#9ca3af" fontSize="7" fontWeight="600">
              PA
            </text>
          </g>
        )}

        {item.type === 'subwoofer' && (
          <g>
            <rect
              x={item.x}
              y={item.y}
              width={item.width}
              height={item.height}
              rx="3"
              fill="#181820"
              stroke="#4f46e5"
              strokeWidth="1.2"
            />
            <circle cx={item.x + 14} cy={cy} r={7} fill="#0d0d12" stroke="#4f46e5" strokeWidth="1" />
            <circle cx={item.x + item.width - 14} cy={cy} r={7} fill="#0d0d12" stroke="#4f46e5" strokeWidth="1" />
            <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill="#9ca3af" fontSize="7" fontWeight="600">
              SUB
            </text>
          </g>
        )}

        {/* BROADCAST CAMERAS */}
        {item.type.startsWith('camera') && (
          <g>
            <line x1={cx} y1={cy} x2={item.x + 4} y2={item.y + item.height - 2} stroke="#10b981" strokeWidth="1.2" />
            <line x1={cx} y1={cy} x2={item.x + item.width - 4} y2={item.y + item.height - 2} stroke="#10b981" strokeWidth="1.2" />
            <circle cx={cx} cy={cy} r={item.width / 3} fill="#181820" stroke="#10b981" strokeWidth="1.2" />
            <circle cx={cx} cy={cy - 3} r={2} fill="#ef4444" />
            <text x={cx} y={item.y + item.height + 9} textAnchor="middle" fill="#9ca3af" fontSize="8" fontWeight="600">
              CAM
            </text>
          </g>
        )}

        {/* EMERGENCY EXIT */}
        {item.type === 'door-exit' && (
          <g>
            <rect
              x={item.x}
              y={item.y}
              width={item.width}
              height={item.height}
              rx="3"
              fill={isObstructed ? '#7f1d1d' : '#064e3b'}
              stroke={isObstructed ? '#ef4444' : '#10b981'}
              strokeWidth="1.2"
            />
            <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill="#ffffff" fontSize="8" fontWeight="700">
              {isObstructed ? 'BLOCKED' : 'EXIT ➔'}
            </text>
          </g>
        )}

        {/* MAIN ENTRANCE */}
        {item.type === 'door-entry' && (
          <g>
            <rect
              x={item.x}
              y={item.y}
              width={item.width}
              height={item.height}
              rx="3"
              fill="#1e3a8a"
              stroke="#3b82f6"
              strokeWidth="1.2"
            />
            <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill="#bfdbfe" fontSize="9" fontWeight="600">
              MAIN ENTRANCE ⬆
            </text>
          </g>
        )}

        {/* FIRE EXTINGUISHER */}
        {item.type === 'fire-extinguisher' && (
          <g>
            <circle cx={cx} cy={cy} r={item.width / 2} fill="#991b1b" stroke="#ef4444" strokeWidth="1.2" />
            <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill="#fff" fontSize="9" fontWeight="700">
              🧯
            </text>
          </g>
        )}

        {/* FOH CONSOLE */}
        {item.type === 'av-console' && (
          <g>
            <rect x={item.x} y={item.y} width={item.width} height={item.height} rx="4" fill="#181820" stroke="#64748b" strokeWidth="1.2" />
            <rect x={item.x + 8} y={item.y + 6} width={28} height={16} rx="2" fill="#0d0d12" stroke="#475569" strokeWidth="0.8" />
            <rect x={item.x + item.width - 36} y={item.y + 6} width={28} height={16} rx="2" fill="#0d0d12" stroke="#475569" strokeWidth="0.8" />
            <text x={cx} y={cy + 9} textAnchor="middle" fill="#9ca3af" fontSize="8" fontWeight="600">
              FOH CONTROL
            </text>
          </g>
        )}

        {/* LIGHTING TRUSS */}
        {item.type === 'lighting-truss' && (
          <g>
            <rect x={item.x} y={item.y} width={item.width} height={item.height} fill="#181820" stroke="#64748b" strokeWidth="1.2" strokeDasharray="5 5" />
            <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill="#cbd5e1" fontSize="8" fontWeight="600">
              OVERHEAD TRUSS RIG &bull; {item.props?.fixtures || 8} SPOTS
            </text>
          </g>
        )}

        {/* PODIUM */}
        {item.type === 'podium' && (
          <g>
            <rect x={item.x} y={item.y} width={item.width} height={item.height} rx="3" fill="#d97706" stroke="#f59e0b" strokeWidth="1.2" />
            <line x1={cx - 5} y1={item.y} x2={cx - 5} y2={item.y - 6} stroke="#f4f4f7" strokeWidth="1" />
            <line x1={cx + 5} y1={item.y} x2={cx + 5} y2={item.y - 6} stroke="#f4f4f7" strokeWidth="1" />
            <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill="#ffffff" fontSize="7" fontWeight="700">
              MIC
            </text>
          </g>
        )}

        {/* BAR & HOSPITALITY */}
        {item.type === 'bar' && (
          <g>
            <rect x={item.x} y={item.y} width={item.width} height={item.height} rx="4" fill="#181820" stroke="#d97706" strokeWidth="1.2" />
            <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill="#f4f4f7" fontSize="9" fontWeight="600">
              🍸 {item.name}
            </text>
          </g>
        )}

        {/* REGISTRATION */}
        {item.type === 'registration' && (
          <g>
            <rect x={item.x} y={item.y} width={item.width} height={item.height} rx="4" fill="#181820" stroke="#6366f1" strokeWidth="1.2" />
            <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill="#f4f4f7" fontSize="9" fontWeight="600">
              📋 {item.name}
            </text>
          </g>
        )}

        {/* Selection Glow Outline */}
        {isSelected && (
          <rect
            x={item.x - 2}
            y={item.y - 2}
            width={item.width + 4}
            height={item.height + 4}
            fill="none"
            stroke="#a78bfa"
            strokeWidth="1.5"
            strokeDasharray="4 2"
            pointerEvents="none"
          />
        )}
      </g>
    );
  };

  // Render Node Curved Bezier Cables (UQURA Nodes / ComfyUI visual connection style)
  const renderSignalWires = () => {
    const items = blueprint.items || [];
    const stages = items.filter(i => i.type === 'stage');
    const consoles = items.filter(i => i.type === 'av-console');
    const speakers = items.filter(i => i.type === 'speaker' || i.type === 'subwoofer');
    const cameras = items.filter(i => i.type.startsWith('camera'));
    const ledWalls = items.filter(i => i.type === 'led-wall');

    const connections = [];

    // Stage to FOH Console
    if (consoles.length > 0 && stages.length > 0) {
      stages.forEach(s => {
        consoles.forEach(c => {
          connections.push({ from: s, to: c, color: '#8b5cf6', label: 'Audio / DMX' });
        });
      });
    }

    // FOH Console to Speakers (or Stage to Speakers)
    const audioSource = consoles.length > 0 ? consoles[0] : (stages.length > 0 ? stages[0] : null);
    if (audioSource) {
      speakers.forEach(sp => {
        connections.push({ from: audioSource, to: sp, color: '#6366f1', label: 'PA Signal' });
      });
    }

    // Cameras to Stage / Console
    const videoTarget = consoles.length > 0 ? consoles[0] : (ledWalls.length > 0 ? ledWalls[0] : (stages.length > 0 ? stages[0] : null));
    if (videoTarget) {
      cameras.forEach(cam => {
        connections.push({ from: cam, to: videoTarget, color: '#10b981', label: '4K SDI' });
      });
    }

    if (connections.length === 0) return null;

    return (
      <g className="signal-wires-layer" pointerEvents="none">
        {connections.map((conn, idx) => {
          const x1 = conn.from.x + conn.from.width / 2;
          const y1 = conn.from.y + conn.from.height / 2;
          const x2 = conn.to.x + conn.to.width / 2;
          const y2 = conn.to.y + conn.to.height / 2;

          const dx = Math.abs(x2 - x1) * 0.45;
          const pathD = `M ${x1} ${y1} C ${x1 + (x2 > x1 ? dx : -dx)} ${y1}, ${x2 - (x2 > x1 ? dx : -dx)} ${y2}, ${x2} ${y2}`;
          const midX = (x1 + x2) / 2;
          const midY = (y1 + y2) / 2;

          return (
            <g key={`wire-${idx}`}>
              {/* Soft glow under-wire */}
              <path
                d={pathD}
                fill="none"
                stroke={conn.color}
                strokeWidth="4"
                opacity="0.18"
              />
              {/* Main signal line */}
              <path
                d={pathD}
                fill="none"
                stroke={conn.color}
                strokeWidth="1.6"
                strokeDasharray="6 3"
                opacity="0.85"
              />
              {/* Endpoint sockets */}
              <circle cx={x1} cy={y1} r={3.5} fill={conn.color} stroke="#ffffff" strokeWidth="1" />
              <circle cx={x2} cy={y2} r={3.5} fill={conn.color} stroke="#ffffff" strokeWidth="1" />
              
              {/* Lightning Bolt Node Chip (Direct match to reference image) */}
              <g transform={`translate(${midX - 11}, ${midY - 11})`}>
                <rect width="22" height="22" rx="6" fill="#101016" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
                <path d="M 12 4 L 7 12 L 11 12 L 10 18 L 15 10 L 12 10 Z" fill={conn.color} />
              </g>
            </g>
          );
        })}
      </g>
    );
  };

  return (
    <div
      ref={viewportRef}
      className={`canvas-viewport ${isSpacePressed || activeTool === 'pan' ? 'panning' : ''}`}
      onWheel={handleWheel}
      onMouseMove={handleMouseMove}
      onMouseDown={handleCanvasMouseDown}
      onMouseUp={handleMouseUp}
      onContextMenu={(e) => handleContextMenu(e, null)}
      style={{
        cursor: isSpacePressed ? 'grab' : isPanning ? 'grabbing' : activeTool === 'pan' ? 'grab' : 'default'
      }}
    >
      {/* Infinite Canvas Stage Layer with Pan and Zoom */}
      <div
        style={{
          position: 'absolute',
          transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`,
          transformOrigin: '0 0',
          transition: isPanning || isDraggingItems ? 'none' : 'transform 0.05s ease-out'
        }}
      >
        {/* Figma Artboard Header Label */}
        <div
          style={{
            position: 'absolute',
            top: -26,
            left: 0,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.72rem',
            fontFamily: 'var(--font-main)',
            fontWeight: 600,
            color: 'var(--text-muted)',
            cursor: 'default',
            userSelect: 'none'
          }}
        >
          <span style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>#</span>
          <span>{blueprint.venueName || 'Venue Floor Plan'}</span>
          <span style={{ opacity: 0.6 }}>&bull;</span>
          <span style={{ fontFamily: 'var(--font-mono)' }}>{blueprint.dimensions?.width}m &times; {blueprint.dimensions?.height}m</span>
        </div>

        {/* Room Artboard / Floor Plan Frame */}
        <div
          className="blueprint-stage-wrapper cad-grid-pattern"
          style={{
            width: roomWidth,
            height: roomHeight,
            position: 'relative'
          }}
        >
          <svg
            ref={svgRef}
            width={roomWidth}
            height={roomHeight}
            viewBox={`0 0 ${roomWidth} ${roomHeight}`}
            className="canvas-background"
          >
            {/* SVG Feather Filters and Gradients for Coverage Areas */}
            <defs>
              <filter id="feather-glow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="feather-blur-wide" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="7" />
              </filter>
              <filter id="feather-halo" x="-80%" y="-80%" width="260%" height="260%">
                <feGaussianBlur stdDeviation="14" />
              </filter>

              <radialGradient id="grad-acoustic-feather" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
                <stop offset="35%" stopColor="#0284c7" stopOpacity="0.12" />
                <stop offset="65%" stopColor="#0369a1" stopOpacity="0.05" />
                <stop offset="88%" stopColor="#075985" stopOpacity="0.01" />
                <stop offset="100%" stopColor="#0c4a6e" stopOpacity="0.0" />
              </radialGradient>

              <radialGradient id="grad-camera-feather" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#34d399" stopOpacity="0.25" />
                <stop offset="45%" stopColor="#10b981" stopOpacity="0.14" />
                <stop offset="75%" stopColor="#059669" stopOpacity="0.05" />
                <stop offset="100%" stopColor="#047857" stopOpacity="0.0" />
              </radialGradient>

              <radialGradient id="grad-safety-feather" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.24" />
                <stop offset="70%" stopColor="#059669" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#047857" stopOpacity="0.0" />
              </radialGradient>

              <radialGradient id="grad-safety-blocked" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ef4444" stopOpacity="0.32" />
                <stop offset="70%" stopColor="#b91c1c" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#991b1b" stopOpacity="0.0" />
              </radialGradient>
            </defs>

            {/* Outer Perimeter Drafting Walls */}
            <rect x="1" y="1" width={roomWidth - 2} height={roomHeight - 2} fill="none" stroke="#334155" strokeWidth="2" />
            <rect x="5" y="5" width={roomWidth - 10} height={roomHeight - 10} fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="6 3" />

            {/* Metric Dimensions Bar Labels */}
            {showDimensions && (
              <g pointerEvents="none">
                <text x={roomWidth / 2} y={16} textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="var(--font-mono)">
                  WIDTH: {pxToMeters(roomWidth)}m
                </text>
                <text x={18} y={roomHeight / 2} textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="var(--font-mono)" transform={`rotate(-90 18 ${roomHeight / 2})`}>
                  DEPTH: {pxToMeters(roomHeight)}m
                </text>
              </g>
            )}

            {/* Node Curved Bezier Cables */}
            {showSignalWires && renderSignalWires()}

            {/* Render All Blueprint Objects */}
            {(blueprint.items || []).map(renderItem)}

            {/* Figma Smart Alignment Guidelines */}
            {activeGuides.map((guide, idx) => {
              if (guide.type === 'vertical') {
                return (
                  <line
                    key={idx}
                    x1={guide.pos}
                    y1={0}
                    x2={guide.pos}
                    y2={roomHeight}
                    stroke="#ef4444"
                    strokeWidth="1"
                    strokeDasharray="4 2"
                    pointerEvents="none"
                  />
                );
              }
              if (guide.type === 'horizontal') {
                return (
                  <line
                    key={idx}
                    x1={0}
                    y1={guide.pos}
                    x2={roomWidth}
                    y2={guide.pos}
                    stroke="#ef4444"
                    strokeWidth="1"
                    strokeDasharray="4 2"
                    pointerEvents="none"
                  />
                );
              }
              return null;
            })}

            {/* 8-Point Bounding Box & Transform Handles */}
            {boundingBox && (
              <g pointerEvents="all">
                <rect
                  x={boundingBox.x - 2}
                  y={boundingBox.y - 2}
                  width={boundingBox.width + 4}
                  height={boundingBox.height + 4}
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth="1.5"
                />

                {/* 4 Corner Resize Handles */}
                <rect
                  x={boundingBox.x - 5}
                  y={boundingBox.y - 5}
                  width={7}
                  height={7}
                  fill="#ffffff"
                  stroke="#6366f1"
                  strokeWidth="1.5"
                  rx="1"
                  style={{ cursor: 'nwse-resize' }}
                  onMouseDown={(e) => handleResizeStart(e, 'nw')}
                />
                <rect
                  x={boundingBox.x + boundingBox.width - 2}
                  y={boundingBox.y - 5}
                  width={7}
                  height={7}
                  fill="#ffffff"
                  stroke="#6366f1"
                  strokeWidth="1.5"
                  rx="1"
                  style={{ cursor: 'nesw-resize' }}
                  onMouseDown={(e) => handleResizeStart(e, 'ne')}
                />
                <rect
                  x={boundingBox.x + boundingBox.width - 2}
                  y={boundingBox.y + boundingBox.height - 2}
                  width={7}
                  height={7}
                  fill="#ffffff"
                  stroke="#6366f1"
                  strokeWidth="1.5"
                  rx="1"
                  style={{ cursor: 'nwse-resize' }}
                  onMouseDown={(e) => handleResizeStart(e, 'se')}
                />
                <rect
                  x={boundingBox.x - 5}
                  y={boundingBox.y + boundingBox.height - 2}
                  width={7}
                  height={7}
                  fill="#ffffff"
                  stroke="#6366f1"
                  strokeWidth="1.5"
                  rx="1"
                  style={{ cursor: 'nesw-resize' }}
                  onMouseDown={(e) => handleResizeStart(e, 'sw')}
                />

                {/* Top Rotation Pivot Lollipop */}
                <line
                  x1={boundingBox.x + boundingBox.width / 2}
                  y1={boundingBox.y - 2}
                  x2={boundingBox.x + boundingBox.width / 2}
                  y2={boundingBox.y - 18}
                  stroke="#6366f1"
                  strokeWidth="1.2"
                />
                <circle
                  cx={boundingBox.x + boundingBox.width / 2}
                  cy={boundingBox.y - 18}
                  r={4.5}
                  fill="#ffffff"
                  stroke="#6366f1"
                  strokeWidth="1.5"
                  style={{ cursor: 'grab' }}
                  onMouseDown={handleRotateStart}
                />
              </g>
            )}

            {/* Marquee Drag Box */}
            {marqueeRect && (
              <rect
                x={marqueeRect.x}
                y={marqueeRect.y}
                width={marqueeRect.width}
                height={marqueeRect.height}
                fill="rgba(99, 102, 241, 0.12)"
                stroke="#6366f1"
                strokeWidth="1"
                strokeDasharray="4 2"
                pointerEvents="none"
              />
            )}
          </svg>
        </div>
      </div>

      {/* Floating HUD Coordinates Pill (Bottom Left) */}
      <div className="canvas-hud-stats">
        <span>Cursor: <strong>X: {cursorPos.meterX}m, Y: {cursorPos.meterY}m</strong></span>
        {selectedItems.length > 0 && (
          <span>Selected: <strong>{selectedItems.length} item{selectedItems.length > 1 ? 's' : ''}</strong></span>
        )}
      </div>

      {/* Floating Viewport Controls (Bottom Right) */}
      <div className="canvas-hud-controls">
        <button
          className="btn-icon btn-ghost"
          onClick={() => {
            if (viewportRef.current) {
              const rect = viewportRef.current.getBoundingClientRect();
              zoomToFit(rect.width, rect.height);
            }
          }}
          title="Zoom to Fit Hall (Shift + 1)"
        >
          <Maximize2 size={13} />
        </button>
        <button
          className="btn-icon btn-ghost"
          onClick={() => setZoom(z => Math.max(0.2, Number((z - 0.15).toFixed(2))))}
          title="Zoom Out"
        >
          <ZoomOut size={13} />
        </button>
        <span
          className="zoom-display-badge"
          onClick={() => setZoom(1)}
          title="Click to reset to 100%"
        >
          {Math.round(zoom * 100)}%
        </span>
        <button
          className="btn-icon btn-ghost"
          onClick={() => setZoom(z => Math.min(3.0, Number((z + 0.15).toFixed(2))))}
          title="Zoom In"
        >
          <ZoomIn size={13} />
        </button>
      </div>

      {/* Right-Click Context Menu */}
      {contextMenu && (
        <div
          className="context-menu-popover"
          style={{
            top: contextMenu.y,
            left: contextMenu.x
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="dropdown-item"
            onClick={() => {
              bringToFront(contextMenu.itemId);
              setContextMenu(null);
            }}
          >
            <ArrowUp size={12} /> Bring to Front
          </button>
          <button
            className="dropdown-item"
            onClick={() => {
              sendToBack(contextMenu.itemId);
              setContextMenu(null);
            }}
          >
            <ArrowDown size={12} /> Send to Back
          </button>
          <button
            className="dropdown-item"
            onClick={() => {
              duplicateItem(contextMenu.itemId);
              setContextMenu(null);
            }}
          >
            <Copy size={12} /> Duplicate
          </button>
          <button
            className="dropdown-item"
            onClick={() => {
              rotateItem(contextMenu.itemId, 15);
              setContextMenu(null);
            }}
          >
            <RotateCw size={12} /> Rotate 15°
          </button>
          <div style={{ height: 1, background: 'var(--border-subtle)', margin: '2px 0' }} />
          <button
            className="dropdown-item"
            style={{ color: 'var(--accent-danger)' }}
            onClick={() => {
              removeItem(contextMenu.itemId);
              setContextMenu(null);
            }}
          >
            <Trash2 size={12} /> Delete
          </button>
        </div>
      )}
    </div>
  );
};
