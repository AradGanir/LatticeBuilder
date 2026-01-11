"""
LatticeBuilder Backend - Phase 1
FastAPI server with real Sage integration
"""

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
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
from backend.database import init_db, get_db, DBFolder, DBLattice

app = FastAPI(title="LatticeBuilder API", version="0.1.0")

# Initialize database on startup
@app.on_event("startup")
def startup_event():
    init_db()

# Configure CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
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

# Storage models
class FolderCreate(BaseModel):
    name: str
    color: Optional[str] = None
    icon: Optional[str] = None

class FolderUpdate(BaseModel):
    name: Optional[str] = None
    color: Optional[str] = None
    icon: Optional[str] = None

class FolderResponse(BaseModel):
    id: str
    name: str
    color: Optional[str] = None
    icon: Optional[str] = None
    dateCreated: int

class SavedLatticeCreate(BaseModel):
    name: str
    description: str = ""
    tags: List[str] = []
    folderId: str
    dateCreated: int
    dateModified: int
    latticeData: LatticeData
    sageExport: str = ""
    executionResults: Optional[str] = None
    notes: str = ""
    thumbnail: Optional[str] = None

class SavedLatticeUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    tags: Optional[List[str]] = None
    folderId: Optional[str] = None
    dateCreated: Optional[int] = None
    dateModified: Optional[int] = None
    latticeData: Optional[LatticeData] = None
    sageExport: Optional[str] = None
    executionResults: Optional[str] = None
    notes: Optional[str] = None
    thumbnail: Optional[str] = None

class SavedLatticeResponse(BaseModel):
    id: str
    name: str
    description: str
    tags: List[str]
    folderId: str
    dateCreated: int
    dateModified: int
    latticeData: LatticeData
    sageExport: str
    executionResults: Optional[str] = None
    notes: str
    thumbnail: Optional[str] = None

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

# ============================================================================
# FOLDER ENDPOINTS
# ============================================================================

@app.get("/api/folders", response_model=List[FolderResponse])
def list_folders(db: Session = Depends(get_db)):
    """Get all folders"""
    folders = db.query(DBFolder).all()
    return [
        FolderResponse(
            id=f.id,
            name=f.name,
            color=f.color,
            icon=f.icon,
            dateCreated=f.date_created
        )
        for f in folders
    ]

@app.post("/api/folders", response_model=FolderResponse, status_code=201)
def create_folder(folder: FolderCreate, db: Session = Depends(get_db)):
    """Create a new folder"""
    import uuid
    folder_id = str(uuid.uuid4())

    db_folder = DBFolder(
        id=folder_id,
        name=folder.name,
        color=folder.color,
        icon=folder.icon,
        date_created=int(datetime.now().timestamp() * 1000)
    )

    db.add(db_folder)
    db.commit()
    db.refresh(db_folder)

    return FolderResponse(
        id=db_folder.id,
        name=db_folder.name,
        color=db_folder.color,
        icon=db_folder.icon,
        dateCreated=db_folder.date_created
    )

@app.get("/api/folders/{folder_id}", response_model=FolderResponse)
def get_folder(folder_id: str, db: Session = Depends(get_db)):
    """Get a specific folder"""
    folder = db.query(DBFolder).filter(DBFolder.id == folder_id).first()
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")

    return FolderResponse(
        id=folder.id,
        name=folder.name,
        color=folder.color,
        icon=folder.icon,
        dateCreated=folder.date_created
    )

@app.put("/api/folders/{folder_id}", response_model=FolderResponse)
def update_folder(folder_id: str, folder_update: FolderUpdate, db: Session = Depends(get_db)):
    """Update a folder"""
    folder = db.query(DBFolder).filter(DBFolder.id == folder_id).first()
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")

    if folder_update.name is not None:
        folder.name = folder_update.name
    if folder_update.color is not None:
        folder.color = folder_update.color
    if folder_update.icon is not None:
        folder.icon = folder_update.icon

    db.commit()
    db.refresh(folder)

    return FolderResponse(
        id=folder.id,
        name=folder.name,
        color=folder.color,
        icon=folder.icon,
        dateCreated=folder.date_created
    )

@app.delete("/api/folders/{folder_id}")
def delete_folder(folder_id: str, db: Session = Depends(get_db)):
    """Delete a folder (moves lattices to uncategorized)"""
    folder = db.query(DBFolder).filter(DBFolder.id == folder_id).first()
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")

    # Move all lattices in this folder to uncategorized
    db.query(DBLattice).filter(DBLattice.folder_id == folder_id).update(
        {"folder_id": "__uncategorized__"}
    )

    db.delete(folder)
    db.commit()

    return {"message": "Folder deleted successfully"}

# ============================================================================
# LATTICE STORAGE ENDPOINTS
# ============================================================================

@app.get("/api/storage/lattices", response_model=List[SavedLatticeResponse])
def list_saved_lattices(db: Session = Depends(get_db)):
    """Get all saved lattices"""
    lattices = db.query(DBLattice).all()
    return [
        SavedLatticeResponse(
            id=l.id,
            name=l.name,
            description=l.description,
            tags=l.tags,
            folderId=l.folder_id,
            dateCreated=l.date_created,
            dateModified=l.date_modified,
            latticeData=l.lattice_data,
            sageExport=l.sage_export,
            executionResults=l.execution_results,
            notes=l.notes,
            thumbnail=l.thumbnail
        )
        for l in lattices
    ]

@app.post("/api/storage/lattices", response_model=SavedLatticeResponse, status_code=201)
def save_lattice_to_storage(lattice: SavedLatticeCreate, db: Session = Depends(get_db)):
    """Save a new lattice"""
    import uuid
    lattice_id = str(uuid.uuid4())

    db_lattice = DBLattice(
        id=lattice_id,
        name=lattice.name,
        description=lattice.description,
        tags=lattice.tags,
        folder_id=lattice.folderId,
        date_created=lattice.dateCreated,
        date_modified=lattice.dateModified,
        lattice_data=lattice.latticeData.dict(),
        sage_export=lattice.sageExport,
        execution_results=lattice.executionResults,
        notes=lattice.notes,
        thumbnail=lattice.thumbnail
    )

    db.add(db_lattice)
    db.commit()
    db.refresh(db_lattice)

    return SavedLatticeResponse(
        id=db_lattice.id,
        name=db_lattice.name,
        description=db_lattice.description,
        tags=db_lattice.tags,
        folderId=db_lattice.folder_id,
        dateCreated=db_lattice.date_created,
        dateModified=db_lattice.date_modified,
        latticeData=LatticeData(**db_lattice.lattice_data),
        sageExport=db_lattice.sage_export,
        executionResults=db_lattice.execution_results,
        notes=db_lattice.notes,
        thumbnail=db_lattice.thumbnail
    )

@app.get("/api/storage/lattices/{lattice_id}", response_model=SavedLatticeResponse)
def get_saved_lattice(lattice_id: str, db: Session = Depends(get_db)):
    """Get a specific saved lattice"""
    lattice = db.query(DBLattice).filter(DBLattice.id == lattice_id).first()
    if not lattice:
        raise HTTPException(status_code=404, detail="Lattice not found")

    return SavedLatticeResponse(
        id=lattice.id,
        name=lattice.name,
        description=lattice.description,
        tags=lattice.tags,
        folderId=lattice.folder_id,
        dateCreated=lattice.date_created,
        dateModified=lattice.date_modified,
        latticeData=LatticeData(**lattice.lattice_data),
        sageExport=lattice.sage_export,
        executionResults=lattice.execution_results,
        notes=lattice.notes,
        thumbnail=lattice.thumbnail
    )

@app.put("/api/storage/lattices/{lattice_id}", response_model=SavedLatticeResponse)
def update_saved_lattice(lattice_id: str, lattice_update: SavedLatticeUpdate, db: Session = Depends(get_db)):
    """Update a saved lattice"""
    lattice = db.query(DBLattice).filter(DBLattice.id == lattice_id).first()
    if not lattice:
        raise HTTPException(status_code=404, detail="Lattice not found")

    # Update fields if provided
    if lattice_update.name is not None:
        lattice.name = lattice_update.name
    if lattice_update.description is not None:
        lattice.description = lattice_update.description
    if lattice_update.tags is not None:
        lattice.tags = lattice_update.tags
    if lattice_update.folderId is not None:
        lattice.folder_id = lattice_update.folderId
    if lattice_update.dateCreated is not None:
        lattice.date_created = lattice_update.dateCreated
    if lattice_update.dateModified is not None:
        lattice.date_modified = lattice_update.dateModified
    if lattice_update.latticeData is not None:
        lattice.lattice_data = lattice_update.latticeData.dict()
    if lattice_update.sageExport is not None:
        lattice.sage_export = lattice_update.sageExport
    if lattice_update.executionResults is not None:
        lattice.execution_results = lattice_update.executionResults
    if lattice_update.notes is not None:
        lattice.notes = lattice_update.notes
    if lattice_update.thumbnail is not None:
        lattice.thumbnail = lattice_update.thumbnail

    db.commit()
    db.refresh(lattice)

    return SavedLatticeResponse(
        id=lattice.id,
        name=lattice.name,
        description=lattice.description,
        tags=lattice.tags,
        folderId=lattice.folder_id,
        dateCreated=lattice.date_created,
        dateModified=lattice.date_modified,
        latticeData=LatticeData(**lattice.lattice_data),
        sageExport=lattice.sage_export,
        executionResults=lattice.execution_results,
        notes=lattice.notes,
        thumbnail=lattice.thumbnail
    )

@app.delete("/api/storage/lattices/{lattice_id}")
def delete_saved_lattice(lattice_id: str, db: Session = Depends(get_db)):
    """Delete a saved lattice"""
    lattice = db.query(DBLattice).filter(DBLattice.id == lattice_id).first()
    if not lattice:
        raise HTTPException(status_code=404, detail="Lattice not found")

    db.delete(lattice)
    db.commit()

    return {"message": "Lattice deleted successfully"}

# ============================================================================
# SAGE INTEGRATION ENDPOINTS
# ============================================================================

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
