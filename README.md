# EventGrid Studio
### Advanced Event Venue Planning, Blueprint Design & Spatial Visualization Platform

EventGrid Studio is a full-stack MERN application designed to simplify the planning and spatial design of complex event venues. It provides an interactive environment for event management teams to design venue layouts, configure audience seating, visualize stage and production equipment, analyze audio coverage, and evaluate emergency access pathways.

The platform combines CAD-inspired 2D blueprint design with spatial visualization and automated planning tools to support more organized and efficient event preparation.

---

## 🚀 Key Features

### 1. Interactive 2D Venue Blueprint Designer

A CAD-inspired workspace for designing and arranging event venue components with precision.

**Stage & Production Setup**
- Place and resize modular and curved stages.
- Add catwalks, speaker podiums, LED video walls, and lighting trusses.
- Configure stage and production equipment layouts.

**Seating & Audience Layouts**
- Configure theater-style seating blocks with automatic seat numbering and row labeling.
- Organize VIP seating sections.
- Design round banquet tables supporting 6, 8, 10, and 12 seats.
- Create classroom and conference seating arrangements.

**Audio & Acoustic Visualization**
- Position line-array PA speakers.
- Visualize directional sound dispersion from 30° to 120°.
- Display sound wave coverage rings.
- Position subwoofers and stage monitors.

**Camera & Broadcast Planning**
- Place tripod cameras, camera cranes, jibs, and ceiling-mounted PTZ cameras.
- Visualize camera Field of View (FOV) and stage sightlines.

**Safety & Emergency Planning**
- Position emergency exit doors with 3-meter clearance zones.
- Detect objects obstructing designated emergency exit areas.
- Highlight potential obstructions visually.
- Configure main entrances, fire extinguishers, and crowd barriers.

### 2. Automated Seating Generator

Generate structured seating layouts with minimal manual effort.

- Auditorium layouts with central and side emergency aisles.
- Automated banquet table arrangements.
- Classroom and training configurations.
- Automatic table numbering and seat calculations.
- Support for different seating capacities and arrangements.

### 3. Venue Safety & Egress Analysis

Tools to assist with preliminary venue safety planning and spatial obstruction detection.

- Evaluate venue capacity against configured emergency exit requirements.
- Detect objects obstructing designated emergency exit clearance zones.
- Highlight potential obstructions visually.
- Provide navigation to objects causing detected conflicts.
- Calculate an overall safety index based on configured checks.

Additional safety components include:
- Emergency exit doors and clearance zones.
- Main entrance and double-door configurations.
- Fire extinguisher placement.
- Crowd barriers and restricted access areas.

### 4. 3D Isometric Venue Visualization

Visualize the designed venue from an elevated perspective.

- Interactive 2.5D / 3D-style venue visualization.
- Adjustable viewing angle, pitch, and rotation.
- Configurable stage elevation.
- Spatial representation of production equipment and venue layouts.
- Improved understanding of stage positioning and audience sightlines.

### 5. Equipment Manifest & Export System

Generate useful planning documents and export venue designs.

**High-Resolution PNG Export**
- Export venue blueprints at 2x resolution.

**JSON CAD Export**
- Save blueprint specifications in a structured JSON format.

**Equipment Manifest**
- Generate printable equipment summaries.
- View total seating capacity and VIP seat counts.
- Review speaker counts, camera placements, and equipment requirements.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite |
| Styling | Vanilla CSS, Glassmorphism Design System |
| Visualization | HTML Canvas, SVG |
| Icons | Lucide Icons |
| Backend | Node.js, Express.js |
| API | RESTful API |
| Database | MongoDB, Mongoose |
| Data Persistence | MongoDB with local JSON fallback |

---

## 📦 Getting Started

Follow these steps to run EventGrid Studio locally.

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- MongoDB (optional, if using the local JSON fallback)

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/adhnan-adz11/Event-managing.git
cd Event-managing
```

**2. Install dependencies**

```bash
npm install
```

**3. Configure environment variables**

Create a `.env` file inside the `server` directory:

```env
MONGODB_URI=your_mongodb_connection_string
PORT=5001
```

MongoDB configuration is optional if you are using the application's local JSON persistence fallback.

**4. Start the application**

```bash
npm run dev
```

If the root development script is configured to run both services concurrently, the application will be available at:

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5001 |
| API Health Check | http://localhost:5001/api/health |

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + Z` / `Cmd + Z` | Undo |
| `Ctrl + Y` / `Cmd + Shift + Z` | Redo |
| `Ctrl + S` / `Cmd + S` | Save Floor Plan |
| `Ctrl + D` / `Cmd + D` | Duplicate Selected Object |
| `Delete` / `Backspace` | Delete Selected Object |
| `R` | Rotate Selected Object by 15° |
| `V` | Switch to Select Tool |
| `H` / `Space + Drag` | Activate Pan Tool |
| `Mouse Wheel` | Zoom In / Out |

---

## 🔮 Future Development Roadmap

EventGrid Studio is an evolving project. The next phase of development focuses on transforming the current blueprint-based planning experience into a more immersive, interactive, and visually advanced venue design platform.

The following enhancements are planned for future versions:

### 1. Full 3D Venue Modeling
- Transition from the current 2D blueprint and isometric visualization approach to a fully interactive 3D environment.
- Allow users to design and explore event venues in three dimensions.
- Introduce realistic representations of stages, seating arrangements, lighting structures, and production equipment.

### 2. UI/UX Redesign
- Introduce a refined, modern, and intuitive user interface.
- Improve workspace organization, navigation, and accessibility.
- Redesign the editing environment to provide a smoother and more efficient workflow.
- Develop a consistent visual design system across all application modules.

### 3. Interactive 3D Object Manipulation
- Enable users to move, rotate, resize, and position venue components directly within the 3D environment.
- Support interactive placement of stages, tables, chairs, speakers, cameras, and lighting equipment.
- Improve spatial accuracy and object positioning controls.

### 4. Advanced Spatial Visualization
- Introduce more realistic stage and audience perspectives.
- Improve camera sightline and Field of View visualization.
- Enhance lighting and acoustic coverage representations.
- Explore realistic venue lighting and environmental visualization.

### 5. Advanced Event Planning Capabilities
- Expand venue customization and configuration options.
- Improve equipment management and production planning.
- Explore additional collaboration and project management capabilities.

*The roadmap represents planned improvements and future possibilities. Features are subject to change as development progresses.*

---

## ⚠️ Safety Disclaimer

The safety and egress analysis features are intended to assist with preliminary venue planning and obstruction detection. They do not constitute certified fire-safety engineering, professional risk assessment, or official NFPA compliance verification.

Actual venue designs must be reviewed against applicable local regulations and approved by qualified professionals.

---

## 📂 Project Repository

**GitHub:** [EventGrid Studio](https://github.com/adhnan-adz11/Event-managing)

---

## 👨‍💻 Project Vision

EventGrid Studio aims to bring venue design, event planning, and production visualization together in a single digital workspace.

By combining interactive blueprint creation, automated seating arrangements, spatial analysis, and future 3D capabilities, the project aims to make complex event planning more accessible, organized, and efficient.

---

*EventGrid Studio — Design the Space. Visualize the Experience. Plan the Event.*
