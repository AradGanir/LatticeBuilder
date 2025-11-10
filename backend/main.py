"""
LatticeBuilder Backend - Phase 1
FastAPI server with real Sage integration
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List, Dict, Any
import json
import os
import sys
from datetime import datetime
from pathlib import Path

# Add sage_scripts to path
project_root = Path(__file__).parent.parent
sys.path.insert(0, str(project_root))

from sage_scripts import discover_scripts, get_script_content, parse_script_metadata
from backend.sage_executor import execute_sage_script, check_sage_available

app = FastAPI(title="LatticeBuilder API", version="0.1.0")

# Configure CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Data models
class Node(BaseModel):
    id: str
    label: str
    x: float
    y: float
    rank: int = 0
    isBottom: Optional[bool] = None
    isTop: Optional[bool] = None
    meta: Dict[str, Any] = {}

class Edge(BaseModel):
    model_config = ConfigDict(populate_by_name=True)  # Allow both field name and alias

    id: str
    from_node: str = Field(alias="from")  # Accept both 'from' and 'from_node'
    to: str
    type: str = "cover"

class LatticeData(BaseModel):
    nodes: List[Node]
    edges: List[Edge]
    properties: Dict[str, Any] = {}

class SageExecuteRequest(BaseModel):
    code: str
    context: Optional[LatticeData] = None
    mode: str = "query"  # "query" or "mutate"

class SageExecuteResponse(BaseModel):
    success: bool
    output_json: Any = None
    logs: str = ""
    new_lattice_json: Optional[LatticeData] = None

class SageRunScriptRequest(BaseModel):
    script_name: str
    lattice: LatticeData
    additional_vars: Optional[Dict[str, Any]] = None
    use_dual: bool = False

class SageRunScriptResponse(BaseModel):
    success: bool
    result: Any = None
    stdout: str = ""
    stderr: str = ""
    error: Optional[str] = None

class ScriptMetadataResponse(BaseModel):
    name: str
    description: str
    category: str
    returns: str
    file_path: str

# In-memory storage for Phase 0
lattice_store: Dict[str, LatticeData] = {}

# Sage scripts directory
SAGE_SCRIPTS_DIR = project_root / "sage_scripts"

@app.get("/")
def read_root():
    return {"message": "LatticeBuilder API - Phase 0", "version": "0.1.0"}

@app.get("/health")
def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow().isoformat()}

@app.post("/api/sage/execute", response_model=SageExecuteResponse)
def execute_sage_code(request: SageExecuteRequest):
    """
    Mocked Sage execution endpoint for Phase 0.
    Returns simulated responses based on code patterns.
    """
    code = request.code.strip()

    # Mock responses based on common patterns
    if "is_lattice" in code:
        return SageExecuteResponse(
            success=True,
            output_json={"result": True, "message": "This is a valid lattice"},
            logs=f"Executed: {code}\nResult: True"
        )

    elif "join" in code or "meet" in code:
        return SageExecuteResponse(
            success=True,
            output_json={"join": "n3", "meet": "n1"},
            logs=f"Executed: {code}\nComputed join/meet operations"
        )

    elif "Poset(" in code or "LatticePoset(" in code:
        # Return a sample lattice structure
        sample_lattice = LatticeData(
            nodes=[
                Node(id="n1", label="0", x=200, y=300, rank=0),
                Node(id="n2", label="a", x=150, y=200, rank=1),
                Node(id="n3", label="b", x=250, y=200, rank=1),
                Node(id="n4", label="1", x=200, y=100, rank=2)
            ],
            edges=[
                Edge(id="e1", from_node="n1", to="n2"),
                Edge(id="e2", from_node="n1", to="n3"),
                Edge(id="e3", from_node="n2", to="n4"),
                Edge(id="e4", from_node="n3", to="n4")
            ],
            properties={"is_lattice": True, "lastChecked": datetime.utcnow().isoformat()}
        )
        return SageExecuteResponse(
            success=True,
            output_json={"message": "Created sample lattice"},
            logs=f"Executed: {code}\nCreated lattice with 4 nodes",
            new_lattice_json=sample_lattice
        )

    else:
        # Generic success response
        return SageExecuteResponse(
            success=True,
            output_json={"result": "ok", "evaluated": code[:50]},
            logs=f"Executed: {code}\n(Mocked response)"
        )

@app.post("/api/lattice", status_code=201)
def save_lattice(lattice: LatticeData):
    """Save a lattice to in-memory storage"""
    lattice_id = f"lattice_{len(lattice_store) + 1}_{datetime.utcnow().timestamp()}"
    lattice_store[lattice_id] = lattice
    return {"id": lattice_id, "message": "Lattice saved successfully"}

@app.get("/api/lattice/{lattice_id}", response_model=LatticeData)
def load_lattice(lattice_id: str):
    """Load a lattice from storage"""
    if lattice_id not in lattice_store:
        raise HTTPException(status_code=404, detail="Lattice not found")
    return lattice_store[lattice_id]

@app.get("/api/lattices")
def list_lattices():
    """List all saved lattices"""
    return {
        "lattices": [
            {"id": lid, "node_count": len(lattice.nodes), "edge_count": len(lattice.edges)}
            for lid, lattice in lattice_store.items()
        ]
    }

@app.get("/api/sage/status")
def sage_status():
    """Check if Sage is available on the system"""
    available = check_sage_available()
    return {
        "sage_available": available,
        "message": "Sage is available" if available else "Sage not found. Please install SageMath."
    }

@app.get("/api/sage/scripts", response_model=List[ScriptMetadataResponse])
def list_sage_scripts():
    """Discover and list all available Sage scripts with metadata"""
    try:
        scripts = discover_scripts(str(SAGE_SCRIPTS_DIR))
        return [
            ScriptMetadataResponse(
                name=script.name,
                description=script.description,
                category=script.category,
                returns=script.returns,
                file_path=script.file_path
            )
            for script in scripts
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error discovering scripts: {str(e)}")

@app.post("/api/sage/run", response_model=SageRunScriptResponse)
def run_sage_script(request: SageRunScriptRequest):
    """
    Execute a Sage script with the provided lattice data.

    Args:
        script_name: Name of the script to execute (without .sage extension)
        lattice: The lattice data (nodes and edges)
        additional_vars: Optional additional variables to pass to the script

    Returns:
        Execution results including success status, result data, and logs
    """
    # Check if Sage is available
    if not check_sage_available():
        raise HTTPException(
            status_code=503,
            detail="Sage is not available on this system. Please install SageMath."
        )

    # Find the script file
    script_path = SAGE_SCRIPTS_DIR / f"{request.script_name}.sage"

    if not script_path.exists():
        raise HTTPException(
            status_code=404,
            detail=f"Script '{request.script_name}' not found"
        )

    # Convert nodes and edges to dict format
    nodes = [node.dict() for node in request.lattice.nodes]
    edges = []
    for edge in request.lattice.edges:
        edge_dict = edge.dict()
        # Handle both 'from' and 'from_node' field names
        if 'from_node' in edge_dict:
            edge_dict['from'] = edge_dict['from_node']
        edges.append(edge_dict)

    # Execute the script
    try:
        result = execute_sage_script(
            script_path=str(script_path),
            lattice_nodes=nodes,
            lattice_edges=edges,
            additional_vars=request.additional_vars,
            timeout=30,
            use_dual=request.use_dual
        )

        return SageRunScriptResponse(
            success=result['success'],
            result=result['result'],
            stdout=result['stdout'],
            stderr=result['stderr'],
            error=result['error']
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error executing script: {str(e)}"
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
