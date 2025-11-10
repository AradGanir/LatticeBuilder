# LatticeBuilder Frontend - Phase 0

React + TypeScript frontend with interactive canvas for building lattices.

## Setup

```bash
cd frontend
npm install
```

## Development

```bash
npm run dev
```

The app will open at http://localhost:5173

## Features (Phase 0)

- **Interactive Canvas**: Click and drag to create and position nodes
- **Tools**:
  - Select: Click to select nodes/edges, drag to move nodes, Shift+click for multi-select
  - Add Node: Click anywhere on canvas to add a new node
  - Add Edge: Click source node, then target node to create directed edge
  - Pan: Drag to pan the canvas
- **Zoom**: Mouse wheel to zoom in/out
- **Save/Load**: Save lattice to browser localStorage
- **Export**: Download lattice as JSON file
- **Delete**: Select items and click "Delete Selected"

## Project Structure

```
src/
├── components/
│   ├── Canvas.tsx          # Main canvas with SVG rendering
│   └── Toolbar.tsx         # Tool buttons and actions
├── hooks/
│   ├── useCanvasState.ts   # Canvas state management
│   └── usePanZoom.ts       # Pan and zoom functionality
├── services/
│   └── api.ts              # Backend API calls
├── utils/
│   ├── idGenerator.ts      # ID generation
│   └── storage.ts          # LocalStorage utilities
├── types.ts                # TypeScript types
├── App.tsx                 # Main app component
└── main.tsx                # Entry point
```

## Usage

1. **Add Nodes**: Select "Add Node" tool and click on the canvas
2. **Connect Nodes**: Select "Add Edge" tool, click source node, then target node
3. **Move Nodes**: Select "Select" tool and drag nodes around
4. **Pan & Zoom**: Use "Pan" tool to drag the canvas, or use mouse wheel to zoom
5. **Save**: Click "Save" to store your lattice in browser storage
6. **Export**: Click "Export JSON" to download the lattice structure

## Build

```bash
npm run build
```

Built files will be in the `dist` directory.
