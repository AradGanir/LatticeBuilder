# Setup Guide

Quick guide to get LatticeBuilder running on your machine.

## Prerequisites

- **Node.js 16+** and npm
- **Python 3.11 or 3.12** (not 3.13)
- **SageMath** (optional, for computational features)

## First-Time Setup

### 1. Install Dependencies

**Backend:**
```bash
cd backend
python3.11 -m venv venv  # or python3.12
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
deactivate
```

**Frontend:**
```bash
cd frontend
npm install
```

### 2. Install SageMath (Optional)

- **macOS**: `brew install sage`
- **Ubuntu/Debian**: `sudo apt install sagemath`
- **Windows**: Use WSL2

Verify: `sage --version`

## Running the App

### Quick Start (Recommended)

From the project root, run the launcher script:

```bash
./start.sh
```

This starts both backend and frontend automatically.

### Manual Start

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate
uvicorn main:app --host 0.0.0.0 --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

## Access

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## Troubleshooting

**Python version error**: Make sure you're using Python 3.11 or 3.12, not 3.13.

**Sage not found**: Install SageMath, then restart the backend.

**Port already in use**: Stop any existing instances or change ports in the code.

## Frontend-Only Mode

If you don't need Sage integration, you can run just the frontend:

```bash
cd frontend
npm run dev
```

Basic lattice building works without the backend.
