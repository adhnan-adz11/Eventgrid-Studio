import mongoose from 'mongoose';

const BlueprintItemSchema = new mongoose.Schema({
  id: { type: String, required: true },
  type: { type: String, required: true },
  name: { type: String, default: 'Object' },
  x: { type: Number, default: 0 },
  y: { type: Number, default: 0 },
  width: { type: Number, default: 60 },
  height: { type: Number, default: 60 },
  rotation: { type: Number, default: 0 },
  layer: { type: String, default: 'structure' },
  color: { type: String, default: '#3b82f6' },
  capacity: { type: Number, default: 0 },
  props: { type: mongoose.Schema.Types.Mixed, default: {} }
}, { _id: false });

const LayerSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  visible: { type: Boolean, default: true },
  locked: { type: Boolean, default: false },
  color: { type: String, default: '#06b6d4' }
}, { _id: false });

const BlueprintSchema = new mongoose.Schema({
  title: { type: String, required: true, default: 'Untitled Event Blueprint' },
  venueName: { type: String, default: 'Main Convention Hall' },
  clientName: { type: String, default: 'Event Host' },
  eventDate: { type: String, default: () => new Date().toISOString().split('T')[0] },
  dimensions: {
    width: { type: Number, default: 40 }, // in meters
    height: { type: Number, default: 25 }, // in meters
    unit: { type: String, default: 'm' },
    gridStep: { type: Number, default: 1 } // 1 meter grid
  },
  targetCapacity: { type: Number, default: 500 },
  items: [BlueprintItemSchema],
  layers: [LayerSchema],
  notes: { type: String, default: '' },
  isTemplate: { type: Boolean, default: false },
  category: { type: String, default: 'General' }
}, {
  timestamps: true
});

export const Blueprint = mongoose.model('Blueprint', BlueprintSchema);
