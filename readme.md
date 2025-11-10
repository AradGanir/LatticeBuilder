# LatticeBuilder

An interactive web application for building, visualizing, and analyzing finite lattices and posets with integrated SageMath support.

## Overview

LatticeBuilder provides an intuitive graphical interface for working with lattice structures. Create lattices visually using drag-and-drop tools, then leverage SageMath's powerful computational capabilities to analyze their properties. The system is designed to be easily extensible—adding new mathematical functionality is as simple as dropping a `.sage` file into a folder.

## Features

- **Interactive Canvas**: Drag-and-drop interface for building lattices
- **Visual Tools**: Add nodes, create edges, select, pan, and zoom
- **Multi-select**: Select multiple elements with Shift+click
- **SageMath Integration**: Run computational scripts directly on your lattices
- **Extensible Scripts**: Add custom Sage functionality by dropping in `.sage` files—no code changes needed
- **Import/Export**: Save lattices as JSON or import/export Sage code
- **Lattice Templates**: Quick-start with pre-built lattice structures (1-n-n-1, etc.)
- **Dual Operations**: Toggle between meet-closed and join-closed computations
- **Browser Storage**: Save/load lattices using localStorage
- **Real-time Results**: Instant feedback from Sage computations

## Quick Start

### Prerequisites

- **Node.js 16+** and npm
- **Python 3.11 or 3.12** (not 3.13—see setup notes below)
- **SageMath** (optional, but recommended for computational features)

> **Important**: The backend requires Python 3.11 or 3.12. Python 3.13 has a compatibility issue with pydantic-core 2.14.1 and will not work.

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/LatticeBuilder.git
   cd LatticeBuilder
   ```

2. **Set up the backend** (use Python 3.11 or 3.12)
   ```bash
   cd backend
   python3.11 -m venv venv  # or python3.12
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. **Set up the frontend**
   ```bash
   cd ../frontend
   npm install
   ```

### Running the App

**Option 1: Full Stack (with Sage integration)**

1. **Start the backend server**
   ```bash
   cd backend
   source venv/bin/activate
   uvicorn main:app --host 0.0.0.0 --port 8000
   ```
   Backend runs at `http://localhost:8000`

2. **Start the frontend** (in a new terminal)
   ```bash
   cd frontend
   npm run dev
   ```
   Frontend opens at `http://localhost:5173`

**Option 2: Frontend-Only Mode**

For basic lattice building without Sage integration, you can run just the frontend:

```bash
cd frontend
npm install
npm run dev
```


The backend is only required for running Sage scripts.

### Installing SageMath (Optional)

For full computational features, install SageMath:

- **macOS**: `brew install sage`
- **Ubuntu/Debian**: `sudo apt install sagemath`
- **Windows**: Use WSL2 and follow Linux instructions
- **Other platforms**: Download from [sagemath.org](https://www.sagemath.org/download.html)

Verify installation:
```bash
sage --version
```

## Usage

### Building Lattices

**Tools:**
- **Select**: Click to select nodes/edges, drag to reposition. Shift+click for multi-select
- **Add Node**: Click anywhere to create a new node
- **Add Edge**: Click source, then target to create a directed edge
- **Pan**: Drag to pan the canvas

**Keyboard:**
- **Mouse Wheel**: Zoom in/out
- **Shift+Click**: Add to selection

**Actions:**
- **Templates**: Load pre-built lattice structures (1-n-n-1, diamond, chain)
- **Import Sage**: Paste Sage LatticePoset code to generate a lattice
- **Export Sage**: Copy lattice as Sage LatticePoset code
- **Save/Load**: Store lattices in browser localStorage
- **Clear Canvas**: Start fresh
- **Delete**: Remove selected elements

### Running Sage Scripts

1. Build or load a lattice
2. Open the **Sage Integration** panel (right side)
3. Check that Sage shows as "Available" (green indicator)
4. (Optional) Select nodes for computation scripts like join/meet
5. Click any script button to execute
6. Results appear below the script list

### Quick Test

To verify the app is working:

1. **Start Frontend**: `cd frontend && npm run dev`
2. **Add Nodes**: Click "Add Node" tool, then click on canvas
3. **Connect Nodes**: Click "Add Edge" tool, click source node, then target node
4. **Move Nodes**: Click "Select" tool and drag nodes
5. **Pan/Zoom**: Use "Pan" tool or mouse wheel
6. **Save**: Click "Save" button
7. **Reload Page**: Press F5
8. **Load**: Click "Load" button—your lattice should reappear!

## SageMath Integration

LatticeBuilder's architecture makes it trivial to add new mathematical functionality. The system automatically discovers `.sage` files in the `sage_scripts/` folder and displays them in the UI, grouped by category.


### How It Works

1. **Script Discovery**: Backend automatically discovers all `.sage` files in `sage_scripts/`
2. **Metadata Parsing**: Each script contains metadata headers describing what it does
3. **Frontend Display**: Scripts are displayed in the Sage panel, grouped by category
4. **Execution**: When you click a script button, the lattice data is sent to the backend
5. **Sage Processing**: Backend converts lattice to Sage LatticePoset format and runs the script
6. **Results Display**: Results are parsed and displayed in the UI

### Adding Custom Scripts

Create a file in `sage_scripts/` following this template:

```sage
# META: name=Your Script Name
# META: description=What your script does
# META: category=validation|computation|analysis
# META: returns=dict

# P is the LatticePoset object passed from frontend
# selected_elements is a list of selected node labels

try:
    # Your Sage code here
    # Example: check some property
    is_distributive = P.is_distributive()

    # Store results in the 'result' variable (required)
    result = {
        'is_distributive': is_distributive,
        'message': f'Lattice is {"" if is_distributive else "not "}distributive'
    }

except Exception as e:
    result = {
        'error': str(e)
    }
```

### Metadata Fields

- **name**: Display name shown in the UI
- **description**: Tooltip description of what the script does
- **category**: Group scripts by category (validation, computation, analysis, etc.)
- **returns**: What type of data the script returns (usually "dict")

### Available Variables

Scripts automatically have access to:

- **P**: The LatticePoset object representing your lattice
- **selected_elements**: List of labels of selected nodes (e.g., `['a1', 'b2']`)
- **result**: Variable where you store the output (must be JSON-serializable)

### Example Scripts

**Check if lattice is modular:**
```sage
# META: name=Check Modularity
# META: description=Determines if the lattice is modular
# META: category=validation
# META: returns=dict

result = {
    'is_modular': P.is_modular(),
    'message': 'Lattice is modular' if P.is_modular() else 'Lattice is not modular'
}
```


### Current Scripts

#### counting.sage (analysis)

Counts and categorizes transfer systems:
- Total number of saturated (join-closed) systems
- Total number of cosaturated (meet-closed) systems
- Counts elements by rank/level
- Uses efficient Frame/Bitset-based enumeration algorithm

#### partition_meet_closed.sage (analysis)

Partitions meet-closed subsets based on which selected elements they contain:
- Select n nodes, get 2^n partitions
- Shows how many subsets contain each combination of selected elements
- Uses the same Frame/Bitset algorithm as counting.sage
- Respects the meet/join toggle (uses P.dual() when needed)

## API Reference

## Development

### Frontend Development

```bash
cd frontend
npm run dev      # Start dev server with hot reload
npm run build    # Production build
npm run lint     # Lint code
```

### Backend Development

```bash
cd backend
source venv/bin/activate
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The `--reload` flag enables auto-restart on code changes.

### Testing Sage Scripts

Test metadata parsing without running the full app:
```bash
python3 sage_scripts/test_metadata.py
```

This will:
1. Parse metadata from all `.sage` files
2. Verify script discovery works
3. Display all found scripts and their metadata

### Adding Lattice Templates

Edit `frontend/src/utils/latticeTemplates.ts` to add new template generators. Example:

```typescript
export const generateMyTemplate = (): LatticeData => {
  const nodes: Node[] = [
    // Define your nodes
  ];
  const edges: Edge[] = [
    // Define your edges
  ];
  return { nodes, edges, properties: {} };
};
```

Then add it to the `latticeTemplates` array.

## Error Handling

Scripts are executed in a sandboxed subprocess with:
- **30-second timeout**
- Automatic error capturing
- Safe JSON serialization
- Detailed error messages in the UI

If a script fails:
- Check the "Debug Output" section in the results
- Verify your Sage syntax
- Ensure the `result` variable is set
- Check that result is JSON-serializable (no custom Sage objects)

## Troubleshooting

### Python Version Issues

**Problem**: `pydantic-core 2.14.1 doesn't compile on Python 3.13`

**Solution**: Use Python 3.11 or 3.12:
```bash
cd backend
python3.11 -m venv venv  # or python3.12
source venv/bin/activate
pip install -r requirements.txt
```

### Sage Not Found

**Problem**: Sage panel shows "Sage Not Available"

**Solution**:
1. Install SageMath (see installation section above)
2. Verify: `sage --version`
3. Restart the backend server
4. Refresh the browser

### Import/Export Not Working

**Problem**: Import Sage button doesn't accept my code

**Solution**: Ensure your Sage code is in dictionary format:
```sage
{
  'a': ['b', 'c'],
  'b': ['d'],
  'c': ['d'],
  'd': []
}
```



### Contributing Sage Scripts

The easiest way to contribute is by adding new Sage scripts! Just:
1. Create a `.sage` file in `sage_scripts/`
2. Add META headers
3. Test locally
4. Submit a PR

No knowledge of React or FastAPI required.

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

Built with React, TypeScript, FastAPI, and SageMath. Created for lattice theory research and education.

Special thanks to the SageMath community for their excellent mathematical software.

---

**Questions or issues?** Open an issue on GitHub or check the API docs at `http://localhost:8000/docs`
