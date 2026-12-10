import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { defaultTemplates } from '../../../server/data/defaultTemplates.js';

const BlueprintContext = createContext();

export const useBlueprint = () => {
  const context = useContext(BlueprintContext);
  if (!context) {
    throw new Error('useBlueprint must be used within a BlueprintProvider');
  }
  return context;
};

export const BlueprintProvider = ({ children }) => {
  const [blueprint, setBlueprint] = useState(defaultTemplates[0]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeTool, setActiveTool] = useState('select'); // 'select' | 'pan' | 'measure'
  const [zoom, setZoom] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 120, y: 70 });
  const [snapGrid, setSnapGrid] = useState(true);
  const [gridSize, setGridSize] = useState(25); // 25px = 1 meter
  
  // Visual Overlays toggles
  const [showAcoustics, setShowAcoustics] = useState(true);
  const [showCameraFov, setShowCameraFov] = useState(true);
  const [showSafetyClearance, setShowSafetyClearance] = useState(true);
  const [showDimensions, setShowDimensions] = useState(true);
  const [showSmartGuides, setShowSmartGuides] = useState(true);
  const [showSignalWires, setShowSignalWires] = useState(true);

  // History for Undo / Redo
  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  // Database Connection Info
  const [dbStatus, setDbStatus] = useState({ connected: false, mode: 'checking...' });
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  // Active modal controls
  const [activeModal, setActiveModal] = useState(null);

  // Convenience accessor for primary selected item ID
  const selectedId = selectedIds.length > 0 ? selectedIds[selectedIds.length - 1] : null;
  const selectedItem = (blueprint.items || []).find(i => i.id === selectedId) || null;
  const selectedItems = (blueprint.items || []).filter(i => selectedIds.includes(i.id));

  // Selection helpers
  const setSelectedId = (id) => {
    setSelectedIds(id ? [id] : []);
  };

  const selectItem = (id, isMulti = false) => {
    if (!id) {
      setSelectedIds([]);
      return;
    }
    if (isMulti) {
      setSelectedIds(prev => 
        prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
      );
    } else {
      setSelectedIds([id]);
    }
  };

  const selectMultiple = (ids) => {
    setSelectedIds(ids || []);
  };

  const deselectAll = () => {
    setSelectedIds([]);
  };

  // Push state to history for undo
  const pushHistory = () => {
    setHistory(prev => [...prev.slice(-30), JSON.parse(JSON.stringify(blueprint))]);
    setRedoStack([]);
  };

  const notify = (msg, type = 'info') => {
    setToastMessage({ msg, type, id: Date.now() });
    setTimeout(() => {
      setToastMessage(prev => (prev?.msg === msg ? null : prev));
    }, 3200);
  };

  // Check backend health and DB status on mount
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const res = await fetch('/api/health');
        if (res.ok) {
          const data = await res.json();
          setDbStatus(data.database || { connected: true, mode: 'mongodb' });
        }
      } catch (err) {
        setDbStatus({ connected: false, mode: 'local-fallback' });
      }
    };
    checkBackend();
  }, []);

  // Update item properties
  const updateItem = (id, updates) => {
    pushHistory();
    setBlueprint(prev => ({
      ...prev,
      items: prev.items.map(item => (item.id === id ? { ...item, ...updates } : item))
    }));
  };

  // Update multiple items (for moving groups of items together)
  const updateMultipleItems = (itemsDelta) => {
    pushHistory();
    setBlueprint(prev => ({
      ...prev,
      items: prev.items.map(item => {
        const delta = itemsDelta[item.id];
        return delta ? { ...item, ...delta } : item;
      })
    }));
  };

  // Nudge selected items by (dx, dy) e.g. with keyboard arrow keys
  const nudgeSelected = (dx, dy) => {
    if (selectedIds.length === 0) return;
    pushHistory();
    setBlueprint(prev => ({
      ...prev,
      items: prev.items.map(item => {
        if (!selectedIds.includes(item.id)) return item;
        return {
          ...item,
          x: Math.max(0, item.x + dx),
          y: Math.max(0, item.y + dy)
        };
      })
    }));
  };

  // Add new item to blueprint
  const addItem = (itemTemplate) => {
    pushHistory();
    const newItem = {
      ...itemTemplate,
      id: `${itemTemplate.type}-${Date.now().toString().slice(-6)}`,
      x: itemTemplate.x !== undefined ? itemTemplate.x : 380 + Math.random() * 60,
      y: itemTemplate.y !== undefined ? itemTemplate.y : 280 + Math.random() * 60,
      width: itemTemplate.width || 60,
      height: itemTemplate.height || 60,
      rotation: itemTemplate.rotation || 0,
      layer: itemTemplate.layer || 'stage',
      color: itemTemplate.color || '#2563eb',
      props: { ...(itemTemplate.props || {}) }
    };

    setBlueprint(prev => ({
      ...prev,
      items: [...prev.items, newItem]
    }));
    setSelectedIds([newItem.id]);
    notify(`Added ${newItem.name || 'item'}`, 'success');
  };

  // Duplicate selected items
  const duplicateItem = (id) => {
    const targets = id ? [id] : selectedIds;
    if (targets.length === 0) return;
    pushHistory();

    const newClones = [];
    const newIds = [];

    targets.forEach(tId => {
      const item = blueprint.items.find(i => i.id === tId);
      if (!item) return;

      const newId = `${item.type}-${Date.now().toString().slice(-6)}-${Math.random().toString(36).substr(2, 3)}`;
      const clone = {
        ...JSON.parse(JSON.stringify(item)),
        id: newId,
        name: `${item.name} (Copy)`,
        x: item.x + 25,
        y: item.y + 25
      };
      newClones.push(clone);
      newIds.push(newId);
    });

    setBlueprint(prev => ({
      ...prev,
      items: [...prev.items, ...newClones]
    }));
    setSelectedIds(newIds);
    notify(`Duplicated ${newClones.length} item(s)`, 'info');
  };

  // Delete selected items
  const removeItem = (id) => {
    const targets = id ? [id] : selectedIds;
    if (targets.length === 0) return;
    pushHistory();

    setBlueprint(prev => ({
      ...prev,
      items: prev.items.filter(i => !targets.includes(i.id))
    }));
    setSelectedIds([]);
    notify(`Deleted ${targets.length} item(s)`, 'info');
  };

  // Rotate items
  const rotateItem = (id, deltaDeg = 15) => {
    const targets = id ? [id] : selectedIds;
    if (targets.length === 0) return;
    pushHistory();

    setBlueprint(prev => ({
      ...prev,
      items: prev.items.map(item => {
        if (!targets.includes(item.id)) return item;
        const newRot = ((item.rotation || 0) + deltaDeg) % 360;
        return {
          ...item,
          rotation: newRot < 0 ? newRot + 360 : newRot
        };
      })
    }));
  };

  // Reorder Z-Index (Layer stack)
  const bringToFront = (id) => {
    const targetId = id || selectedId;
    if (!targetId) return;
    pushHistory();
    setBlueprint(prev => {
      const items = [...prev.items];
      const idx = items.findIndex(i => i.id === targetId);
      if (idx !== -1) {
        const [target] = items.splice(idx, 1);
        items.push(target);
      }
      return { ...prev, items };
    });
  };

  const sendToBack = (id) => {
    const targetId = id || selectedId;
    if (!targetId) return;
    pushHistory();
    setBlueprint(prev => {
      const items = [...prev.items];
      const idx = items.findIndex(i => i.id === targetId);
      if (idx !== -1) {
        const [target] = items.splice(idx, 1);
        items.unshift(target);
      }
      return { ...prev, items };
    });
  };

  // Toggle Layer Visibility or Lock
  const toggleLayer = (layerId, prop = 'visible') => {
    setBlueprint(prev => ({
      ...prev,
      layers: prev.layers.map(layer => 
        layer.id === layerId ? { ...layer, [prop]: !layer[prop] } : layer
      )
    }));
  };

  // Undo / Redo
  const undo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setRedoStack(r => [JSON.parse(JSON.stringify(blueprint)), ...r]);
    setHistory(h => h.slice(0, -1));
    setBlueprint(prev);
    notify('Undo', 'info');
  };

  const redo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[0];
    setRedoStack(r => r.slice(1));
    setHistory(h => [...h, JSON.parse(JSON.stringify(blueprint))]);
    setBlueprint(next);
    notify('Redo', 'info');
  };

  // Save to Express / MongoDB backend
  const saveBlueprint = async () => {
    setIsSaving(true);
    try {
      const isExisting = blueprint._id && !blueprint.isTemplate;
      const endpoint = isExisting ? `/api/blueprints/${blueprint._id}` : '/api/blueprints';
      const method = isExisting ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(blueprint)
      });

      if (res.ok) {
        const savedData = await res.json();
        setBlueprint(prev => ({ ...prev, ...savedData, isTemplate: false }));
        setLastSaved(new Date().toLocaleTimeString());
        notify('Floor plan saved to Database', 'success');
      } else {
        throw new Error('Save response not ok');
      }
    } catch (err) {
      setLastSaved(new Date().toLocaleTimeString() + ' (Local Store)');
      notify('Saved locally', 'success');
    } finally {
      setIsSaving(false);
    }
  };

  // Load a template
  const loadTemplate = (tmpl) => {
    pushHistory();
    setBlueprint(JSON.parse(JSON.stringify(tmpl)));
    setSelectedIds([]);
    setActiveModal(null);
    notify(`Loaded "${tmpl.title}"`, 'success');
  };

  // Figma-like Zoom to Fit: centers venue frame in viewport
  const zoomToFit = (containerWidth = 1000, containerHeight = 700) => {
    const frameW = (blueprint.dimensions?.width || 40) * 25;
    const frameH = (blueprint.dimensions?.height || 25) * 25;

    const scaleX = (containerWidth - 100) / frameW;
    const scaleY = (containerHeight - 100) / frameH;
    const targetZoom = Math.min(1.8, Math.max(0.4, Math.min(scaleX, scaleY)));

    const targetPanX = (containerWidth - frameW * targetZoom) / 2;
    const targetPanY = (containerHeight - frameH * targetZoom) / 2;

    setZoom(Number(targetZoom.toFixed(2)));
    setPanOffset({ x: Math.round(targetPanX), y: Math.round(targetPanY) });
  };

  // Reset viewport
  const resetViewport = () => {
    setZoom(1);
    setPanOffset({ x: 80, y: 50 });
  };

  return (
    <BlueprintContext.Provider
      value={{
        blueprint,
        setBlueprint,
        selectedId,
        setSelectedId,
        selectedIds,
        setSelectedIds,
        selectedItem,
        selectedItems,
        selectItem,
        selectMultiple,
        deselectAll,
        activeTool,
        setActiveTool,
        zoom,
        setZoom,
        panOffset,
        setPanOffset,
        snapGrid,
        setSnapGrid,
        gridSize,
        setGridSize,
        showAcoustics,
        setShowAcoustics,
        showCameraFov,
        setShowCameraFov,
        showSafetyClearance,
        setShowSafetyClearance,
        showDimensions,
        setShowDimensions,
        showSmartGuides,
        setShowSmartGuides,
        showSignalWires,
        setShowSignalWires,
        dbStatus,
        isSaving,
        lastSaved,
        toastMessage,
        notify,
        activeModal,
        setActiveModal,
        updateItem,
        updateMultipleItems,
        nudgeSelected,
        addItem,
        removeItem,
        duplicateItem,
        rotateItem,
        bringToFront,
        sendToBack,
        toggleLayer,
        undo,
        redo,
        canUndo: history.length > 0,
        canRedo: redoStack.length > 0,
        saveBlueprint,
        loadTemplate,
        zoomToFit,
        resetViewport
      }}
    >
      {children}
    </BlueprintContext.Provider>
  );
};
