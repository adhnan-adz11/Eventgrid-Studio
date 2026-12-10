export const defaultTemplates = [
  {
    _id: "template-tech-summit",
    id: "template-tech-summit",
    title: "Global Tech Keynote & Summit 2026",
    venueName: "Metropolitan Grand Convention Hall A",
    clientName: "Apex Tech Innovations",
    eventDate: "2026-11-15",
    dimensions: {
      width: 40,
      height: 25,
      unit: "m",
      gridStep: 1
    },
    targetCapacity: 850,
    isTemplate: true,
    category: "Keynote / Conference",
    notes: "Main auditorium configuration with dual 4K LED screens, line-array audio, 3-camera 4K broadcast setup, and fire-compliant exit safety clearance corridors.",
    layers: [
      { id: "structure", name: "Venue & Walls", visible: true, locked: false, color: "#475569" },
      { id: "stage", name: "Stage & Production", visible: true, locked: false, color: "#b45309" },
      { id: "seating", name: "Audience Seating", visible: true, locked: false, color: "#2563eb" },
      { id: "av", name: "Audio, Video & Lighting", visible: true, locked: false, color: "#475569" },
      { id: "safety", name: "Safety & Emergency Exits", visible: true, locked: false, color: "#059669" }
    ],
    items: [
      // Stage & Backdrop
      {
        id: "stage-main",
        type: "stage",
        name: "Main Keynote Stage",
        x: 320,
        y: 60,
        width: 560,
        height: 150,
        rotation: 0,
        layer: "stage",
        color: "#b45309",
        capacity: 0,
        props: { elevation: "1.2m", shape: "curved-front", material: "Matte Black Wood" }
      },
      {
        id: "led-backdrop",
        type: "led-wall",
        name: "Curved 4K LED Backdrop Wall",
        x: 300,
        y: 40,
        width: 600,
        height: 20,
        rotation: 0,
        layer: "av",
        color: "#334155",
        capacity: 0,
        props: { resolution: "7680x2160", pitch: "1.9mm" }
      },
      {
        id: "stage-podium",
        type: "podium",
        name: "Keynote Speaker Podium",
        x: 410,
        y: 130,
        width: 45,
        height: 40,
        rotation: 0,
        layer: "stage",
        color: "#b45309",
        capacity: 0,
        props: { dualMic: true, confidenceScreen: true }
      },
      {
        id: "lighting-truss-front",
        type: "lighting-truss",
        name: "Downstage Lighting Truss",
        x: 280,
        y: 80,
        width: 640,
        height: 25,
        rotation: 0,
        layer: "av",
        color: "#475569",
        capacity: 0,
        props: { fixtures: 12, type: "Moving Heads & Warm Washes" }
      },
      // Audio Line Arrays & Subwoofers
      {
        id: "speaker-pa-left",
        type: "speaker",
        name: "Left Line-Array PA",
        x: 240,
        y: 110,
        width: 40,
        height: 45,
        rotation: 20,
        layer: "av",
        color: "#2563eb",
        capacity: 0,
        props: {
          soundAngle: 90,
          soundRange: 450,
          dbLevel: "115 dB",
          coverageVisual: true
        }
      },
      {
        id: "speaker-pa-right",
        type: "speaker",
        name: "Right Line-Array PA",
        x: 920,
        y: 110,
        width: 40,
        height: 45,
        rotation: -20,
        layer: "av",
        color: "#2563eb",
        capacity: 0,
        props: {
          soundAngle: 90,
          soundRange: 450,
          dbLevel: "115 dB",
          coverageVisual: true
        }
      },
      {
        id: "subwoofer-left",
        type: "subwoofer",
        name: "Subwoofer Array (L)",
        x: 340,
        y: 220,
        width: 55,
        height: 35,
        rotation: 0,
        layer: "av",
        color: "#334155",
        capacity: 0,
        props: { power: "4000W" }
      },
      {
        id: "subwoofer-right",
        type: "subwoofer",
        name: "Subwoofer Array (R)",
        x: 805,
        y: 220,
        width: 55,
        height: 35,
        rotation: 0,
        layer: "av",
        color: "#334155",
        capacity: 0,
        props: { power: "4000W" }
      },
      // Broadcast Video Cameras
      {
        id: "camera-center-jib",
        type: "camera-jib",
        name: "Main Broadcast Crane / Jib",
        x: 600,
        y: 670,
        width: 50,
        height: 50,
        rotation: 0,
        layer: "av",
        color: "#059669",
        capacity: 0,
        props: {
          fovAngle: 65,
          fovRange: 580,
          isLive: true,
          resolution: "4K 60fps"
        }
      },
      {
        id: "camera-left-tripod",
        type: "camera-tripod",
        name: "Stage Left Pedestal Cam",
        x: 180,
        y: 330,
        width: 40,
        height: 40,
        rotation: 40,
        layer: "av",
        color: "#059669",
        capacity: 0,
        props: {
          fovAngle: 55,
          fovRange: 400,
          isLive: true
        }
      },
      {
        id: "camera-right-tripod",
        type: "camera-tripod",
        name: "Stage Right Pedestal Cam",
        x: 980,
        y: 330,
        width: 40,
        height: 40,
        rotation: -40,
        layer: "av",
        color: "#059669",
        capacity: 0,
        props: {
          fovAngle: 55,
          fovRange: 400,
          isLive: true
        }
      },
      // Front Row VIP Seating
      {
        id: "vip-seating-left",
        type: "seat-block",
        name: "VIP Front Row A (Left)",
        x: 280,
        y: 260,
        width: 280,
        height: 60,
        rotation: 0,
        layer: "seating",
        color: "#7c3aed",
        capacity: 24,
        props: {
          rows: 2,
          cols: 12,
          isVIP: true,
          seatType: "Leather Executive Armchair",
          spacing: 24
        }
      },
      {
        id: "vip-seating-right",
        type: "seat-block",
        name: "VIP Front Row A (Right)",
        x: 640,
        y: 260,
        width: 280,
        height: 60,
        rotation: 0,
        layer: "seating",
        color: "#7c3aed",
        capacity: 24,
        props: {
          rows: 2,
          cols: 12,
          isVIP: true,
          seatType: "Leather Executive Armchair",
          spacing: 24
        }
      },
      // General Audience Seating (Theater Rows)
      {
        id: "theater-block-left",
        type: "seat-block",
        name: "Auditorium Block Left",
        x: 230,
        y: 350,
        width: 320,
        height: 180,
        rotation: 0,
        layer: "seating",
        color: "#2563eb",
        capacity: 120,
        props: {
          rows: 6,
          cols: 20,
          isVIP: false,
          seatType: "Theater Foldable Padded Chair",
          spacing: 16
        }
      },
      {
        id: "theater-block-right",
        type: "seat-block",
        name: "Auditorium Block Right",
        x: 650,
        y: 350,
        width: 320,
        height: 180,
        rotation: 0,
        layer: "seating",
        color: "#2563eb",
        capacity: 120,
        props: {
          rows: 6,
          cols: 20,
          isVIP: false,
          seatType: "Theater Foldable Padded Chair",
          spacing: 16
        }
      },
      // Rear Seating Blocks
      {
        id: "theater-rear-left",
        type: "seat-block",
        name: "Rear Tier Seating (L)",
        x: 230,
        y: 560,
        width: 270,
        height: 150,
        rotation: 0,
        layer: "seating",
        color: "#1d4ed8",
        capacity: 90,
        props: {
          rows: 5,
          cols: 18,
          isVIP: false,
          seatType: "Standard Conference Chair"
        }
      },
      {
        id: "theater-rear-right",
        type: "seat-block",
        name: "Rear Tier Seating (R)",
        x: 700,
        y: 560,
        width: 270,
        height: 150,
        rotation: 0,
        layer: "seating",
        color: "#1d4ed8",
        capacity: 90,
        props: {
          rows: 5,
          cols: 18,
          isVIP: false,
          seatType: "Standard Conference Chair"
        }
      },
      // FOH Production Booth
      {
        id: "foh-console",
        type: "av-console",
        name: "FOH Production & Audio Desk",
        x: 535,
        y: 560,
        width: 130,
        height: 70,
        rotation: 0,
        layer: "av",
        color: "#475569",
        capacity: 4,
        props: {
          gear: ["Yamaha Rivage PM5", "GrandMA3 Lighting Desk", "vMix 4K Switcher"]
        }
      },
      // Entrances and Safety Exits
      {
        id: "entry-main-center",
        type: "door-entry",
        name: "Grand Main Hall Entrance",
        x: 520,
        y: 770,
        width: 160,
        height: 25,
        rotation: 0,
        layer: "safety",
        color: "#2563eb",
        capacity: 0,
        props: { doubleDoors: true, widthMeters: 4.5 }
      },
      {
        id: "exit-emergency-west",
        type: "door-exit",
        name: "Emergency Fire Exit West",
        x: 35,
        y: 350,
        width: 25,
        height: 90,
        rotation: 0,
        layer: "safety",
        color: "#059669",
        capacity: 0,
        props: { panicBar: true, clearanceMeters: 3, illuminatedSign: true }
      },
      {
        id: "exit-emergency-east",
        type: "door-exit",
        name: "Emergency Fire Exit East",
        x: 1140,
        y: 350,
        width: 25,
        height: 90,
        rotation: 0,
        layer: "safety",
        color: "#059669",
        capacity: 0,
        props: { panicBar: true, clearanceMeters: 3, illuminatedSign: true }
      },
      {
        id: "fire-safety-station-1",
        type: "fire-extinguisher",
        name: "Fire Extinguisher Station (West)",
        x: 65,
        y: 120,
        width: 28,
        height: 28,
        rotation: 0,
        layer: "safety",
        color: "#dc2626",
        capacity: 0,
        props: { inspectionValid: true }
      },
      {
        id: "fire-safety-station-2",
        type: "fire-extinguisher",
        name: "Fire Extinguisher Station (East)",
        x: 1105,
        y: 120,
        width: 28,
        height: 28,
        rotation: 0,
        layer: "safety",
        color: "#dc2626",
        capacity: 0,
        props: { inspectionValid: true }
      },
      // Registration & Welcome Area
      {
        id: "reg-desk-left",
        type: "registration",
        name: "Attendee Check-in & Badge Desk",
        x: 230,
        y: 745,
        width: 180,
        height: 40,
        rotation: 0,
        layer: "decor",
        color: "#475569",
        capacity: 6,
        props: { terminals: 4 }
      },
      {
        id: "reg-desk-right",
        type: "registration",
        name: "VIP / Media Accreditation Desk",
        x: 790,
        y: 745,
        width: 180,
        height: 40,
        rotation: 0,
        layer: "decor",
        color: "#475569",
        capacity: 4,
        props: { terminals: 3 }
      }
    ]
  },
  {
    _id: "template-gala-dinner",
    id: "template-gala-dinner",
    title: "Annual Charity Gala & Awards Banquet",
    venueName: "The Royal Crystal Ballroom",
    clientName: "Elysium Foundation",
    eventDate: "2026-12-10",
    dimensions: {
      width: 36,
      height: 24,
      unit: "m",
      gridStep: 1
    },
    targetCapacity: 320,
    isTemplate: true,
    category: "Gala / Banquet",
    notes: "Elegant round banquet tables with central dance floor, awards stage, open cocktail bars, and discreet AV coverage.",
    layers: [
      { id: "structure", name: "Venue & Walls", visible: true, locked: false, color: "#475569" },
      { id: "stage", name: "Stage & Dance Floor", visible: true, locked: false, color: "#b45309" },
      { id: "seating", name: "Banquet Tables", visible: true, locked: false, color: "#475569" },
      { id: "av", name: "AV & Production", visible: true, locked: false, color: "#2563eb" },
      { id: "safety", name: "Safety & Exits", visible: true, locked: false, color: "#059669" }
    ],
    items: [
      {
        id: "gala-stage",
        type: "stage",
        name: "Awards & Entertainment Stage",
        x: 420,
        y: 60,
        width: 360,
        height: 120,
        rotation: 0,
        layer: "stage",
        color: "#b45309",
        capacity: 0,
        props: { elevation: "0.8m", style: "Velvet Drapery & Arch" }
      },
      {
        id: "dance-floor",
        type: "stage",
        name: "Parquet Dance Floor",
        x: 460,
        y: 200,
        width: 280,
        height: 160,
        rotation: 0,
        layer: "stage",
        color: "#334155",
        capacity: 80,
        props: { surface: "Oak Parquet" }
      },
      // Round Tables Left Flank
      { id: "table-1", type: "table-round", name: "VIP Table 1 (8-Top)", x: 250, y: 150, width: 85, height: 85, rotation: 0, layer: "seating", color: "#b45309", capacity: 8, props: { tableNum: 1, isVIP: true } },
      { id: "table-2", type: "table-round", name: "Table 2 (8-Top)", x: 140, y: 220, width: 85, height: 85, rotation: 0, layer: "seating", color: "#475569", capacity: 8, props: { tableNum: 2 } },
      { id: "table-3", type: "table-round", name: "Table 3 (8-Top)", x: 260, y: 280, width: 85, height: 85, rotation: 0, layer: "seating", color: "#475569", capacity: 8, props: { tableNum: 3 } },
      { id: "table-4", type: "table-round", name: "Table 4 (8-Top)", x: 150, y: 360, width: 85, height: 85, rotation: 0, layer: "seating", color: "#475569", capacity: 8, props: { tableNum: 4 } },
      { id: "table-5", type: "table-round", name: "Table 5 (8-Top)", x: 270, y: 430, width: 85, height: 85, rotation: 0, layer: "seating", color: "#475569", capacity: 8, props: { tableNum: 5 } },
      { id: "table-6", type: "table-round", name: "Table 6 (8-Top)", x: 160, y: 510, width: 85, height: 85, rotation: 0, layer: "seating", color: "#475569", capacity: 8, props: { tableNum: 6 } },

      // Round Tables Right Flank
      { id: "table-7", type: "table-round", name: "VIP Table 7 (8-Top)", x: 865, y: 150, width: 85, height: 85, rotation: 0, layer: "seating", color: "#b45309", capacity: 8, props: { tableNum: 7, isVIP: true } },
      { id: "table-8", type: "table-round", name: "Table 8 (8-Top)", x: 975, y: 220, width: 85, height: 85, rotation: 0, layer: "seating", color: "#475569", capacity: 8, props: { tableNum: 8 } },
      { id: "table-9", type: "table-round", name: "Table 9 (8-Top)", x: 855, y: 280, width: 85, height: 85, rotation: 0, layer: "seating", color: "#475569", capacity: 8, props: { tableNum: 9 } },
      { id: "table-10", type: "table-round", name: "Table 10 (8-Top)", x: 965, y: 360, width: 85, height: 85, rotation: 0, layer: "seating", color: "#475569", capacity: 8, props: { tableNum: 10 } },
      { id: "table-11", type: "table-round", name: "Table 11 (8-Top)", x: 845, y: 430, width: 85, height: 85, rotation: 0, layer: "seating", color: "#475569", capacity: 8, props: { tableNum: 11 } },
      { id: "table-12", type: "table-round", name: "Table 12 (8-Top)", x: 955, y: 510, width: 85, height: 85, rotation: 0, layer: "seating", color: "#475569", capacity: 8, props: { tableNum: 12 } },

      // Center Back Tables
      { id: "table-13", type: "table-round", name: "Table 13 (8-Top)", x: 440, y: 420, width: 85, height: 85, rotation: 0, layer: "seating", color: "#475569", capacity: 8, props: { tableNum: 13 } },
      { id: "table-14", type: "table-round", name: "Table 14 (8-Top)", x: 675, y: 420, width: 85, height: 85, rotation: 0, layer: "seating", color: "#475569", capacity: 8, props: { tableNum: 14 } },
      { id: "table-15", type: "table-round", name: "Table 15 (8-Top)", x: 560, y: 510, width: 85, height: 85, rotation: 0, layer: "seating", color: "#475569", capacity: 8, props: { tableNum: 15 } },

      // Bars & Catering
      { id: "cocktail-bar-left", type: "bar", name: "Cocktail & Beverage Bar", x: 100, y: 640, width: 180, height: 50, rotation: 0, layer: "decor", color: "#475569", capacity: 0, props: { bartenders: 3 } },
      { id: "buffet-station-right", type: "buffet", name: "Catering Station", x: 920, y: 640, width: 180, height: 50, rotation: 0, layer: "decor", color: "#475569", capacity: 0, props: { warmers: 4 } },

      // Audio & Cameras
      { id: "gala-speaker-l", type: "speaker", name: "Audio Column L", x: 380, y: 90, width: 30, height: 35, rotation: 25, layer: "av", color: "#2563eb", capacity: 0, props: { soundAngle: 80, soundRange: 350 } },
      { id: "gala-speaker-r", type: "speaker", name: "Audio Column R", x: 790, y: 90, width: 30, height: 35, rotation: -25, layer: "av", color: "#2563eb", capacity: 0, props: { soundAngle: 80, soundRange: 350 } },
      { id: "gala-camera-ptz", type: "camera-ptz", name: "Ceiling PTZ Camera 1", x: 600, y: 380, width: 35, height: 35, rotation: 0, layer: "av", color: "#059669", capacity: 0, props: { fovAngle: 70, fovRange: 320 } },

      // Safety Exits
      { id: "gala-entry", type: "door-entry", name: "Ballroom Foyer Entry", x: 510, y: 760, width: 180, height: 25, rotation: 0, layer: "safety", color: "#2563eb", capacity: 0 },
      { id: "gala-exit-l", type: "door-exit", name: "Service & Fire Exit (West)", x: 30, y: 320, width: 25, height: 80, rotation: 0, layer: "safety", color: "#059669", capacity: 0 },
      { id: "gala-exit-r", type: "door-exit", name: "Service & Fire Exit (East)", x: 1145, y: 320, width: 25, height: 80, rotation: 0, layer: "safety", color: "#059669", capacity: 0 }
    ]
  },
  {
    _id: "template-blank-arena",
    id: "template-blank-arena",
    title: "Blank Exhibition & Concert Arena",
    venueName: "Custom Venue Space",
    clientName: "New Event Planner",
    eventDate: "2026-10-30",
    dimensions: {
      width: 40,
      height: 25,
      unit: "m",
      gridStep: 1
    },
    targetCapacity: 500,
    isTemplate: true,
    category: "Blank Canvas",
    notes: "Clean venue template with perimeter boundaries, main double doors, and dual emergency egress exits. Ready for custom blueprint design.",
    layers: [
      { id: "structure", name: "Venue & Walls", visible: true, locked: false, color: "#475569" },
      { id: "stage", name: "Stage & Risers", visible: true, locked: false, color: "#b45309" },
      { id: "seating", name: "Seating & Tables", visible: true, locked: false, color: "#2563eb" },
      { id: "av", name: "Audio / Visual / Lighting", visible: true, locked: false, color: "#475569" },
      { id: "safety", name: "Safety & Exits", visible: true, locked: false, color: "#059669" }
    ],
    items: [
      { id: "blank-entry", type: "door-entry", name: "Main Entrance", x: 530, y: 765, width: 140, height: 25, rotation: 0, layer: "safety", color: "#2563eb" },
      { id: "blank-exit-1", type: "door-exit", name: "Emergency Exit 1", x: 35, y: 360, width: 25, height: 80, rotation: 0, layer: "safety", color: "#059669" },
      { id: "blank-exit-2", type: "door-exit", name: "Emergency Exit 2", x: 1140, y: 360, width: 25, height: 80, rotation: 0, layer: "safety", color: "#059669" }
    ]
  }
];
