# LatticeBuilder

An interactive web application for building, visualizing, and analyzing finite lattices and posets with integrated SageMath support.

## What is LatticeBuilder?

LatticeBuilder provides an intuitive graphical interface for working with lattice structures. Create lattices visually using drag-and-drop tools, then leverage SageMath's powerful computational capabilities to analyze their properties. Perfect for research teams working on lattice theory, order theory, and related mathematical structures.

## Key Features

- **Interactive Canvas** - Drag-and-drop interface for building lattices with nodes and edges
- **Visual Editing** - Multi-select, copy/paste, undo/redo, keyboard shortcuts
- **SageMath Integration** - Execute computational scripts directly on lattices
- **Extensible Scripts** - Add custom `.sage` files to extend functionality
- **Library System** - Save, organize, and manage lattices in folders with metadata
- **Lattice Templates** - Quick-start with pre-built structures (1-n-n-1 patterns, etc.)
- **Dual Mode** - Toggle between meet-closed and join-closed operations
- **Import/Export** - JSON and Sage code format support
- **Team Collaboration** - Shared workspace when deployed with Docker

## Docker Deployment (Recommended)

The easiest way to run LatticeBuilder for a team is using Docker. This packages everything (frontend, backend, SageMath, and database) into a single container.

### Prerequisites

- Docker 20.10+
- Docker Compose 2.0+
- 5 GB disk space
- 2-4 GB RAM

### Quick Start

```bash
# Clone the repository
git clone <your-repo-url>
cd LatticeAppV2

# Validate setup (optional)
./test-docker.sh

# Start the application
docker-compose up -d

# Access at http://localhost:5173
```

First build takes 10-15 minutes due to SageMath installation. Subsequent starts are instant.

### Custom Ports

If ports 5173 or 8000 are in use:

```bash
# Create .env file
echo "FRONTEND_PORT=80" > .env
echo "BACKEND_PORT=8080" >> .env

# Restart
docker-compose down
docker-compose up -d
```

### Common Commands

```bash
# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Restart
docker-compose restart

# Stop
docker-compose down

# Update after pulling new code
git pull
docker-compose down
docker-compose up -d --build
```

### Data Backup

All lattices and folders persist in a Docker volume:

```bash
# Backup
docker run --rm \
  -v latticeappv2_lattice-data:/data \
  -v $(pwd):/backup \
  alpine tar czf /backup/backup-$(date +%Y%m%d).tar.gz /data

# Restore
docker run --rm \
  -v latticeappv2_lattice-data:/data \
  -v $(pwd):/backup \
  alpine tar xzf /backup/backup-YYYYMMDD.tar.gz -C /
```

## Adding Custom Sage Scripts

Sage scripts in the `sage_scripts/` directory are automatically discovered and available in the UI.

### Script Format

```python
# META: name=My Script Name
# META: description=What this script computes
# META: category=analysis
# META: returns=string

# The lattice is available as variable 'L'
# Return result as a Python primitive (not Sage object)

result = L.is_distributive()
return str(result)
```

### Metadata Fields

- `name` - Display name in the UI
- `description` - What the script does
- `category` - Organization category (analysis, counting, validation, etc.)
- `returns` - Return type (string, number, list, dict)

### Adding Scripts (Docker)

Scripts are mounted as a volume, so you can add/edit without rebuilding:

```bash
# Add your script
cp my_analysis.sage sage_scripts/

# Restart to reload
docker-compose restart
```

### Available Variables

Your scripts automatically have access to:

- `L` or `P` - The LatticePoset object
- `selected_elements` - List of selected node labels
- `result` - Store your output here (must be JSON-serializable)

### Example Scripts

**Check if modular:**
```python
# META: name=Check Modularity
# META: description=Determines if the lattice is modular
# META: category=validation
# META: returns=string

is_modular = L.is_modular()
result = f"Lattice is {'modular' if is_modular else 'not modular'}"
```

**Count elements:**
```python
# META: name=Element Count
# META: description=Count number of elements
# META: category=analysis
# META: returns=number

result = len(L.list())
```

## Local Development (Without Docker)

For development work on the application itself:

### Prerequisites

- Node.js 16+
- Python 3.11 or 3.12 (not 3.13)
- SageMath (optional)

### Setup

```bash
# Backend
cd backend
python3.11 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

Access at http://localhost:5173

## Keyboard Shortcuts

- `Delete/Backspace` - Delete selected elements
- `Ctrl+Z` - Undo
- `Ctrl+Shift+Z` - Redo
- `Ctrl+C` - Copy selected
- `Ctrl+V` - Paste
- `Esc` - Clear selection
- `Shift+A` - Select all
- `Shift+I` - Invert selection
- `0-9` - Switch tools
- `Shift+H` - Show help

## Production Deployment

For production, run behind a reverse proxy for HTTPS:

```nginx
server {
    listen 80;
    server_name lattice.youruniversity.edu;

    location / {
        proxy_pass http://localhost:5173;
        proxy_set_header Host $host;
    }

    location /api/ {
        proxy_pass http://localhost:8000/api/;
        proxy_set_header Host $host;
    }
}
```

Then bind Docker to localhost in `docker-compose.yml`:
```yaml
ports:
  - "127.0.0.1:5173:5173"
  - "127.0.0.1:8000:8000"
```

## Troubleshooting

### Docker won't start
```bash
docker-compose logs  # Check error messages
```

### Port conflicts
```bash
lsof -i :5173  # See what's using the port
lsof -i :8000
# Then change ports in .env file
```

### Can't access application
```bash
docker-compose ps  # Verify running
curl http://localhost:8000/health  # Test backend
```

### Sage scripts not executing
```bash
docker exec latticebuilder sage --version  # Verify Sage
docker-compose logs backend                 # Check errors
```

### Reset everything (deletes all data)
```bash
docker-compose down -v
docker-compose up -d
```

## Technology Stack

- **Frontend**: React 18, TypeScript, Vite
- **Backend**: FastAPI (Python)
- **Database**: SQLite
- **Math Engine**: SageMath 10.x
- **Deployment**: Docker + Docker Compose

## Project Structure

```
LatticeAppV2/
├── frontend/           # React + TypeScript UI
├── backend/            # FastAPI server
│   ├── main.py         # API endpoints
│   ├── database.py     # SQLite models
│   └── sage_executor.py # Sage integration
├── sage_scripts/       # Custom Sage scripts
├── Dockerfile          # Docker image
├── docker-compose.yml  # Deployment config
└── docker-entrypoint.sh # Startup script
```

## License

[Your License Here]

## Support

- GitHub Issues: <repo-url>/issues
- Email: <your-email>
