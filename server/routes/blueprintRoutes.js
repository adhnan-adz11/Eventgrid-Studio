import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Blueprint } from '../models/Blueprint.js';
import { defaultTemplates } from '../data/defaultTemplates.js';
import { getDbState } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../data');
const LOCAL_STORE_FILE = path.join(DATA_DIR, 'saved-blueprints.json');

const router = express.Router();

// Helper to ensure local storage file exists
const readLocalStore = () => {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(LOCAL_STORE_FILE)) {
      fs.writeFileSync(LOCAL_STORE_FILE, JSON.stringify(defaultTemplates, null, 2));
      return [...defaultTemplates];
    }
    const raw = fs.readFileSync(LOCAL_STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...defaultTemplates];
  } catch (err) {
    console.error('Error reading local blueprint store:', err);
    return [...defaultTemplates];
  }
};

const writeLocalStore = (data) => {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(LOCAL_STORE_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error writing local blueprint store:', err);
  }
};

// Seed MongoDB with templates if empty
export const seedDefaultDataIfNeeded = async () => {
  const db = getDbState();
  if (db.connected) {
    try {
      const count = await Blueprint.countDocuments();
      if (count === 0) {
        console.log('Seeding MongoDB with professional event templates...');
        await Blueprint.insertMany(defaultTemplates);
      }
    } catch (e) {
      console.warn('Could not seed MongoDB:', e.message);
    }
  } else {
    // Ensure local file store is initialized
    readLocalStore();
  }
};

// 1. GET /api/blueprints - list all
router.get('/', async (req, res) => {
  const db = getDbState();
  try {
    if (db.connected) {
      const blueprints = await Blueprint.find().sort({ updatedAt: -1 });
      return res.json(blueprints);
    } else {
      const local = readLocalStore();
      return res.json(local);
    }
  } catch (err) {
    console.error('Failed to get blueprints:', err);
    const local = readLocalStore();
    return res.json(local);
  }
});

// 2. GET /api/blueprints/:id - get single
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const db = getDbState();

  try {
    if (db.connected && id.length === 24) {
      const doc = await Blueprint.findById(id);
      if (doc) return res.json(doc);
    }

    // Try finding by custom id or in local store
    if (db.connected) {
      const doc = await Blueprint.findOne({ id });
      if (doc) return res.json(doc);
    }

    const local = readLocalStore();
    const item = local.find(b => b.id === id || b._id === id);
    if (item) return res.json(item);

    // Fallback to first template if not found
    return res.status(404).json({ error: 'Blueprint not found' });
  } catch (err) {
    console.error('Error finding blueprint:', err);
    const local = readLocalStore();
    const item = local.find(b => b.id === id || b._id === id);
    if (item) return res.json(item);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// 3. POST /api/blueprints - create new
router.post('/', async (req, res) => {
  const blueprintData = {
    ...req.body,
    id: req.body.id || `bp-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const db = getDbState();
  try {
    let savedDoc = null;
    if (db.connected) {
      try {
        const bp = new Blueprint(blueprintData);
        savedDoc = await bp.save();
      } catch (mongoErr) {
        console.warn('MongoDB save error, falling back to local file store:', mongoErr.message);
      }
    }

    // Always mirror to local store for resilience
    const local = readLocalStore();
    const toStore = savedDoc ? savedDoc.toObject() : blueprintData;
    local.unshift(toStore);
    writeLocalStore(local);

    return res.status(201).json(toStore);
  } catch (err) {
    console.error('Error creating blueprint:', err);
    return res.status(500).json({ error: 'Failed to create blueprint' });
  }
});

// 4. PUT /api/blueprints/:id - update existing
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const updateData = {
    ...req.body,
    updatedAt: new Date().toISOString()
  };

  const db = getDbState();
  try {
    let updatedDoc = null;
    if (db.connected) {
      try {
        if (id.length === 24) {
          updatedDoc = await Blueprint.findByIdAndUpdate(id, updateData, { new: true });
        } else {
          updatedDoc = await Blueprint.findOneAndUpdate({ id }, updateData, { new: true });
        }
      } catch (mongoErr) {
        console.warn('MongoDB update error:', mongoErr.message);
      }
    }

    const local = readLocalStore();
    const index = local.findIndex(b => b.id === id || b._id === id);
    if (index !== -1) {
      local[index] = { ...local[index], ...updateData };
      writeLocalStore(local);
      return res.json(updatedDoc || local[index]);
    } else {
      local.unshift(updateData);
      writeLocalStore(local);
      return res.json(updatedDoc || updateData);
    }
  } catch (err) {
    console.error('Error updating blueprint:', err);
    return res.status(500).json({ error: 'Failed to update blueprint' });
  }
});

// 5. DELETE /api/blueprints/:id - delete
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  const db = getDbState();

  try {
    if (db.connected) {
      try {
        if (id.length === 24) {
          await Blueprint.findByIdAndDelete(id);
        } else {
          await Blueprint.findOneAndDelete({ id });
        }
      } catch (e) {
        console.warn('MongoDB delete failed:', e.message);
      }
    }

    let local = readLocalStore();
    local = local.filter(b => b.id !== id && b._id !== id);
    writeLocalStore(local);

    return res.json({ success: true, message: 'Blueprint deleted successfully' });
  } catch (err) {
    console.error('Error deleting blueprint:', err);
    return res.status(500).json({ error: 'Failed to delete blueprint' });
  }
});

// 6. GET /api/blueprints/:id/manifest - calculate equipment & safety manifest
router.get('/:id/manifest', async (req, res) => {
  const { id } = req.params;
  const local = readLocalStore();
  const bp = local.find(b => b.id === id || b._id === id) || defaultTemplates[0];

  const items = bp.items || [];

  // Metrics aggregation
  let totalSeatingCapacity = 0;
  let vipSeats = 0;
  let totalSpeakers = 0;
  let totalCameras = 0;
  let totalStages = 0;
  let totalExits = 0;
  let totalEntries = 0;
  let fireExtinguishers = 0;

  const inventory = {};

  items.forEach(item => {
    // Inventory count
    const typeKey = item.type || 'unknown';
    inventory[typeKey] = (inventory[typeKey] || 0) + 1;

    if (item.type === 'seat-block') {
      const cap = item.capacity || ((item.props?.rows || 1) * (item.props?.cols || 1));
      totalSeatingCapacity += cap;
      if (item.props?.isVIP) vipSeats += cap;
    } else if (item.type === 'seat') {
      totalSeatingCapacity += 1;
      if (item.props?.isVIP) vipSeats += 1;
    } else if (item.type === 'table-round' || item.type === 'table-rect') {
      const cap = item.capacity || item.props?.tableSeats || 8;
      totalSeatingCapacity += cap;
      if (item.props?.isVIP) vipSeats += cap;
    } else if (item.type === 'speaker' || item.type === 'subwoofer') {
      totalSpeakers += 1;
    } else if (item.type.startsWith('camera')) {
      totalCameras += 1;
    } else if (item.type === 'stage') {
      totalStages += 1;
    } else if (item.type === 'door-exit') {
      totalExits += 1;
    } else if (item.type === 'door-entry') {
      totalEntries += 1;
    } else if (item.type === 'fire-extinguisher') {
      fireExtinguishers += 1;
    }
  });

  // Safety Egress estimation: NFPA / OSHA standard recommendation: ~1 exit per 250 occupants, min 2 exits
  const recommendedExits = Math.max(2, Math.ceil(totalSeatingCapacity / 250));
  const egressCompliant = totalExits >= (totalSeatingCapacity > 50 ? 2 : 1);

  return res.json({
    blueprintId: bp.id || bp._id,
    title: bp.title,
    venueName: bp.venueName,
    dimensions: bp.dimensions,
    summary: {
      totalCapacity: totalSeatingCapacity,
      targetCapacity: bp.targetCapacity || 0,
      capacityUtilizationPct: bp.targetCapacity ? Math.round((totalSeatingCapacity / bp.targetCapacity) * 100) : 100,
      vipSeats,
      standardSeats: totalSeatingCapacity - vipSeats,
      totalSpeakers,
      totalCameras,
      totalStages,
      totalExits,
      totalEntries,
      fireExtinguishers
    },
    safetyCompliance: {
      egressCompliant,
      actualExits: totalExits,
      recommendedExits,
      fireExtinguishersPresent: fireExtinguishers > 0,
      safetyScore: egressCompliant && fireExtinguishers >= 2 ? 98 : egressCompliant ? 85 : 62,
      status: egressCompliant ? 'PASS' : 'WARNING_INSUFFICIENT_EXITS'
    },
    inventory
  });
});

export default router;
