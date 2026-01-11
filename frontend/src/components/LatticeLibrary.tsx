/**
 * Gallery view for browsing and managing saved lattices
 */

import { useState, useEffect } from 'react';
import type { SavedLattice, Folder, SortField, SortDirection } from '../types/storage';
import { LatticeCard } from './LatticeCard';
import { EditLatticeModal } from './EditLatticeModal';
import { FolderSidebar } from './FolderSidebar';
import { ViewLatticeModal } from './ViewLatticeModal';
import { RunSageModal } from './RunSageModal';

interface LatticeLibraryProps {
  lattices: SavedLattice[];
  folders: Folder[];
  isLoading: boolean;
  onLoad: (lattice: SavedLattice) => void;
  onDelete: (id: string) => void;
  onUpdateMetadata: (
    id: string,
    updates: Partial<Omit<SavedLattice, 'id' | 'latticeData' | 'sageExport' | 'thumbnail'>>
  ) => Promise<void>;
  onRefresh: (sortBy: SortField, sortDirection: SortDirection) => void;
  onSaveFolder: (folder: Folder) => void;
  onDeleteFolder: (id: string) => void;
  onClose: () => void;
}

export const LatticeLibrary = ({
  lattices,
  folders,
  isLoading,
  onLoad,
  onDelete,
  onUpdateMetadata,
  onRefresh,
  onSaveFolder,
  onDeleteFolder,
  onClose,
}: LatticeLibraryProps) => {
  const [sortBy, setSortBy] = useState<SortField>('dateModified');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [editingLattice, setEditingLattice] = useState<SavedLattice | null>(null);
  const [viewingLattice, setViewingLattice] = useState<SavedLattice | null>(null);
  const [runSageLattice, setRunSageLattice] = useState<SavedLattice | null>(null);

  // Filter lattices by selected folder
  const filteredLattices = selectedFolderId === null
    ? lattices
    : lattices.filter(l => l.folderId === selectedFolderId);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !editingLattice && !viewingLattice && !runSageLattice) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose, editingLattice, viewingLattice, runSageLattice]);

  useEffect(() => {
    onRefresh(sortBy, sortDirection);
  }, [sortBy, sortDirection, onRefresh]);

  const handleSortChange = (newSortBy: SortField) => {
    if (newSortBy === sortBy) {
      // Toggle direction if clicking same field
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortDirection('desc');
    }
  };

  const handleLoadLattice = (lattice: SavedLattice) => {
    onLoad(lattice);
    onClose();
  };

  const handleSaveResults = async (id: string, results: string) => {
    await onUpdateMetadata(id, { executionResults: results });
  };

  return (
    <>
      <div
        className="modal-overlay"
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
        }}
      >
        <div
          className="lattice-library"
          onClick={(e) => e.stopPropagation()}
          style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            width: '90%',
            maxWidth: '1200px',
            height: '85vh',
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '20px 30px',
              borderBottom: '1px solid #e5e7eb',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: 'white',
              zIndex: 1,
            }}
          >
            <div>
              <h2 style={{ margin: 0, marginBottom: '5px' }}>Lattice Library</h2>
              <div style={{ fontSize: '14px', color: '#6b7280' }}>
                {filteredLattices.length} of {lattices.length} {lattices.length === 1 ? 'lattice' : 'lattices'}
                {selectedFolderId && ' in this folder'}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              {/* Sort controls */}
              <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                <span style={{ fontSize: '14px', color: '#6b7280' }}>Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => handleSortChange(e.target.value as SortField)}
                  style={{
                    padding: '6px 10px',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px',
                    fontSize: '14px',
                    cursor: 'pointer',
                  }}
                >
                  <option value="dateModified">Date Modified</option>
                  <option value="dateCreated">Date Created</option>
                  <option value="name">Name</option>
                </select>
                <button
                  onClick={() => setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')}
                  style={{
                    padding: '6px 10px',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px',
                    backgroundColor: 'white',
                    cursor: 'pointer',
                    fontSize: '14px',
                  }}
                  title={sortDirection === 'asc' ? 'Ascending' : 'Descending'}
                >
                  {sortDirection === 'asc' ? '↑' : '↓'}
                </button>
              </div>

              <button
                onClick={onClose}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#e5e7eb',
                  color: '#374151',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 500,
                }}
              >
                Close
              </button>
            </div>
          </div>

          {/* Main Content Area with Sidebar */}
          <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
            {/* Folder Sidebar */}
            <FolderSidebar
              folders={folders}
              lattices={lattices}
              selectedFolderId={selectedFolderId}
              onSelectFolder={setSelectedFolderId}
              onSaveFolder={onSaveFolder}
              onDeleteFolder={onDeleteFolder}
            />

            {/* Lattice Grid */}
            <div
              style={{
                flex: 1,
                padding: '30px',
                overflowY: 'auto',
              }}
            >
              {isLoading ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    color: '#6b7280',
                  }}
                >
                  Loading lattices...
                </div>
              ) : filteredLattices.length === 0 ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  color: '#6b7280',
                  gap: '10px',
                }}
              >
                <div style={{ fontSize: '48px' }}>📚</div>
                <div style={{ fontSize: '18px', fontWeight: 500 }}>
                  {selectedFolderId ? 'No lattices in this folder' : 'No lattices saved yet'}
                </div>
                <div style={{ fontSize: '14px' }}>
                  {selectedFolderId
                    ? 'Save a lattice to this folder or select a different folder'
                    : 'Create a lattice and click "Save" to add it to your library'}
                </div>
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                  gap: '20px',
                }}
              >
                {filteredLattices.map((lattice) => (
                  <LatticeCard
                    key={lattice.id}
                    lattice={lattice}
                    onLoad={handleLoadLattice}
                    onEdit={setEditingLattice}
                    onView={setViewingLattice}
                    onRunSage={setRunSageLattice}
                    onDelete={onDelete}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      </div>

      {/* Edit Modal */}
      {editingLattice && (
        <EditLatticeModal
          lattice={editingLattice}
          folders={folders}
          onSave={onUpdateMetadata}
          onClose={() => setEditingLattice(null)}
        />
      )}

      {/* View Lattice Modal */}
      {viewingLattice && (
        <ViewLatticeModal
          lattice={viewingLattice}
          onClose={() => setViewingLattice(null)}
          onEdit={() => {
            setEditingLattice(viewingLattice);
            setViewingLattice(null);
          }}
        />
      )}

      {/* Run Sage Modal */}
      {runSageLattice && (
        <RunSageModal
          lattice={runSageLattice}
          onSaveResults={handleSaveResults}
          onClose={() => setRunSageLattice(null)}
        />
      )}
    </>
  );
};
