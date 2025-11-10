# LatticeBuilder Backend - Phase 0

Minimal FastAPI backend with mocked Sage responses.

## Setup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

## Run

```bash
python main.py
```

Server will start on http://localhost:8000

## API Endpoints

- `GET /` - API info
- `GET /health` - Health check
- `POST /api/sage/execute` - Execute Sage code (mocked)
- `POST /api/lattice` - Save a lattice
- `GET /api/lattice/{id}` - Load a lattice
- `GET /api/lattices` - List all lattices

## Interactive API Docs

Visit http://localhost:8000/docs for interactive Swagger UI documentation.
