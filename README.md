# EventGrid Studio — MERN Stack Event Blueprint & Floor Plan CAD Designer

A full-stack MERN application for **Event Management Teams** to plan, architect, and simulate complex event venues. Design complete floor plans (blueprints) including stage placements, theater & banquet seating configurations, line-array audio acoustic dispersion coverage, broadcast cameras with lines of sight (FOV), and emergency egress safety compliance.

---

## 🚀 Key Features

### 1. Interactive 2D CAD Blueprint Canvas
- **Stage & Rigging**: Place and resize main stages (modular rectangle or curved front), catwalks, speaker podiums, LED video walls, and overhead lighting trusses.
- **Audience Seating & Tables**:
  - Configurable theater blocks with automated seat counts, row letters, and VIP tier tagging.
  - Round banquet tables (6-top, 8-top, 10-top, 12-top) with numbered chairs.
  - Classroom / conference tables.
- **Acoustic & Sound Wave Simulation**:
  - Line-Array PA speakers with directional acoustic dispersion cones ($30^\circ$ to $120^\circ$) and sound wave rings.
  - High-output subwoofers and stage monitors.
- **Broadcast Video Optics**:
  - Tripod pedestal cameras, overhead cranes/jibs, and robotic ceiling PTZ cameras.
  - Dynamic Field-of-View (FOV) cones of vision projected across the audience to the stage.
- **Safety Egress & Life Safety**:
  - Emergency Fire Exit doors with 3-meter safety clearance zones.
  - Visual collision warning: Turns **RED** if any chair, table, or stage obstructs an emergency exit buffer!
  - Main double entrances, fire extinguishers, and crowd barriers.

### 2. Automated Seating Generator
- Generate complete auditorium theater layouts with central/side fire egress aisles.
- Generate round banquet dinner table grids with automatic table numbering.
- Generate classroom training setups.

### 3. Life Safety & Fire Code Compliance Auditor
- Evaluates total venue capacity vs. required emergency exits (NFPA standard).
- Detects physical exit corridor obstructions and provides quick links to offending objects.
- Computes overall Safety Index Score (e.g., 98% PASS).

### 4. 3D Isometric Venue Visualizer
- Orbiting 2.5D / 3D elevated perspective of the event space.
- Adjustable pitch, rotation yaw, and stage riser elevation.
- Visualizes stage sightlines and lighting rigs from spectator height.

### 5. Equipment Manifest & High-Res Export
- **Export to High-Res PNG**: 2x Retina resolution rendering of the current blueprint.
- **Export to JSON CAD**: Standardized blueprint specification file.
- **Printable Equipment Manifest Sheet**: Clean breakdown of total seats, VIP seats, camera line-of-sight notes, speaker counts, and vendor inventory.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, Vanilla CSS Design System with Glassmorphism & Blueprint CAD Styling, Lucide Icons, Canvas & SVG optics.
- **Backend**: Node.js, Express.js, RESTful API.
- **Database**: MongoDB with Mongoose (with seamless local persistent fallback mode if local MongoDB is not running).

---

## 📦 Getting Started

### 1. Start Both Backend & Frontend Concurrently:
```bash
npm run dev
```
- **Frontend App**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:5001](http://localhost:5001)
- **API Health**: [http://localhost:5001/api/health](http://localhost:5001/api/health)

### 2. Connect to MongoDB Atlas (Optional):
In `server/.env`, set your connection string:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/event_blueprint_db
PORT=5001
```
*(If MongoDB is not running locally, the server automatically saves blueprints to `server/data/saved-blueprints.json` without interruptions).*

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl+Z` / `Cmd+Z` | Undo |
| `Ctrl+Y` / `Cmd+Shift+Z` | Redo |
| `Ctrl+S` / `Cmd+S` | Save Floor Plan to Database |
| `Ctrl+D` / `Cmd+D` | Duplicate Selected Object |
| `Delete` / `Backspace` | Delete Selected Object |
| `R` | Rotate Selected Object 15° |
| `V` | Switch to Select Tool |
| `H` / `Space+Drag` | Switch to Pan Canvas Tool |
| `Mouse Wheel` | Smooth Zoom In / Out |
