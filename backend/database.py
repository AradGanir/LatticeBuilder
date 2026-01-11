"""
Database models and configuration for LatticeBuilder
Uses SQLite with SQLAlchemy 2.0
"""

from sqlalchemy import create_engine, Column, String, Integer, Text, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from pathlib import Path
import os

# Database setup
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./latticebuilder.db")

# Create engine with check_same_thread=False for SQLite
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


# Database Models
class DBFolder(Base):
    """Folder for organizing lattices"""
    __tablename__ = "folders"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    color = Column(String, nullable=True)
    icon = Column(String, nullable=True)
    date_created = Column(Integer, nullable=False)


class DBLattice(Base):
    """Saved lattice with metadata"""
    __tablename__ = "lattices"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    description = Column(Text, default="")
    tags = Column(JSON, default=list)  # Stored as JSON array
    folder_id = Column(String, nullable=False, index=True)
    date_created = Column(Integer, nullable=False, index=True)
    date_modified = Column(Integer, nullable=False, index=True)

    # Lattice structure (stored as JSON)
    lattice_data = Column(JSON, nullable=False)
    sage_export = Column(Text, default="")

    # Optional metadata
    execution_results = Column(Text, nullable=True)
    notes = Column(Text, default="")
    thumbnail = Column(Text, nullable=True)  # Base64 SVG


# Database initialization
def init_db():
    """Create all tables"""
    Base.metadata.create_all(bind=engine)


def get_db():
    """Dependency for getting database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
