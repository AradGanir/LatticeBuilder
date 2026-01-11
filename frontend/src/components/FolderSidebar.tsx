/**
 * Folder sidebar for library - explorer-like structure
 */

import { useState } from 'react';
import type { Folder, SavedLattice } from '../types/storage';
import { UNCATEGORIZED_FOLDER_ID } from '../types/storage';
import { FolderModal } from './FolderModal';

interface FolderSidebarProps {
  folders: Folder[];
  lattices: SavedLattice[];
  selectedFolderId: string | null;
  onSelectFolder: (folderId: string | null) => void;
  onSaveFolder: (folder: Folder) => void;
  onDeleteFolder: (id: string) => void;
}

export const FolderSidebar = ({
  folders,
  lattices,
  selectedFolderId,
  onSelectFolder,
  onSaveFolder,
  onDeleteFolder,
}: FolderSidebarProps) => {
  const [showNewFolderModal, setShowNewFolderModal] = useState(false);
  const [editingFolder, setEditingFolder] = useState<Folder | null>(null);

  // Count lattices per folder
  const getLatticeCount = (folderId: string) => {
    return lattices.filter((l) => l.folderId === folderId).length;
  };

  const uncategorizedCount = getLatticeCount(UNCATEGORIZED_FOLDER_ID);
  const totalCount = lattices.length;

  const handleDeleteFolder = (folder: Folder) => {
    if (confirm(`Delete folder "${folder.name}"? Lattices will be moved to Uncategorized.`)) {
      onDeleteFolder(folder.id);
      if (selectedFolderId === folder.id) {
        onSelectFolder(null);
      }
    }
  };

  return (
    <>
      <div
        style={{
          width: '250px',
          borderRight: '1px solid #e5e7eb',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#f9fafb',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px',
            borderBottom: '1px solid #e5e7eb',
            backgroundColor: 'white',
          }}
        >
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>Folders</h3>
        </div>

        {/* Folder list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
          {/* All Lattices */}
          <div
            onClick={() => onSelectFolder(null)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              borderRadius: '4px',
              cursor: 'pointer',
              backgroundColor: selectedFolderId === null ? '#eff6ff' : 'transparent',
              color: selectedFolderId === null ? '#1e40af' : '#374151',
              fontWeight: selectedFolderId === null ? 600 : 400,
            }}
            onMouseEnter={(e) => {
              if (selectedFolderId !== null)
                e.currentTarget.style.backgroundColor = '#f3f4f6';
            }}
            onMouseLeave={(e) => {
              if (selectedFolderId !== null)
                e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <span style={{ fontSize: '16px' }}>📚</span>
            <span style={{ flex: 1, fontSize: '14px' }}>All Lattices</span>
            <span style={{ fontSize: '12px', color: '#6b7280' }}>{totalCount}</span>
          </div>

          {/* Uncategorized */}
          <div
            onClick={() => onSelectFolder(UNCATEGORIZED_FOLDER_ID)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              borderRadius: '4px',
              cursor: 'pointer',
              backgroundColor:
                selectedFolderId === UNCATEGORIZED_FOLDER_ID ? '#eff6ff' : 'transparent',
              color: selectedFolderId === UNCATEGORIZED_FOLDER_ID ? '#1e40af' : '#374151',
              fontWeight: selectedFolderId === UNCATEGORIZED_FOLDER_ID ? 600 : 400,
            }}
            onMouseEnter={(e) => {
              if (selectedFolderId !== UNCATEGORIZED_FOLDER_ID)
                e.currentTarget.style.backgroundColor = '#f3f4f6';
            }}
            onMouseLeave={(e) => {
              if (selectedFolderId !== UNCATEGORIZED_FOLDER_ID)
                e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <span style={{ fontSize: '16px' }}>📁</span>
            <span style={{ flex: 1, fontSize: '14px' }}>Uncategorized</span>
            <span style={{ fontSize: '12px', color: '#6b7280' }}>{uncategorizedCount}</span>
          </div>

          {/* Divider */}
          <div style={{ height: '1px', backgroundColor: '#e5e7eb', margin: '10px 0' }} />

          {/* User folders */}
          {folders.map((folder) => {
            const count = getLatticeCount(folder.id);
            const isSelected = selectedFolderId === folder.id;

            return (
              <div
                key={folder.id}
                onClick={() => onSelectFolder(folder.id)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setEditingFolder(folder);
                }}
                data-group="folder-item"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 12px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  backgroundColor: isSelected ? '#eff6ff' : 'transparent',
                  fontWeight: isSelected ? 600 : 400,
                  position: 'relative',
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) e.currentTarget.style.backgroundColor = '#f3f4f6';
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <span style={{ fontSize: '16px' }}>{folder.icon || '📁'}</span>
                <span
                  style={{
                    flex: 1,
                    fontSize: '14px',
                    color: folder.color || '#374151',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                  title={folder.name}
                >
                  {folder.name}
                </span>
                <span style={{ fontSize: '12px', color: '#6b7280' }}>{count}</span>

                {/* Actions (show on hover) */}
                <div
                  style={{
                    display: 'none',
                    position: 'absolute',
                    right: '8px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    gap: '4px',
                  }}
                  className="folder-actions"
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingFolder(folder);
                    }}
                    style={{
                      padding: '2px 6px',
                      fontSize: '12px',
                      border: 'none',
                      borderRadius: '3px',
                      backgroundColor: '#3b82f6',
                      color: 'white',
                      cursor: 'pointer',
                    }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteFolder(folder);
                    }}
                    style={{
                      padding: '2px 6px',
                      fontSize: '12px',
                      border: 'none',
                      borderRadius: '3px',
                      backgroundColor: '#ef4444',
                      color: 'white',
                      cursor: 'pointer',
                    }}
                  >
                    Del
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* New Folder Button */}
        <div
          style={{
            padding: '15px',
            borderTop: '1px solid #e5e7eb',
            backgroundColor: 'white',
          }}
        >
          <button
            onClick={() => setShowNewFolderModal(true)}
            style={{
              width: '100%',
              padding: '8px',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 500,
            }}
          >
            + New Folder
          </button>
        </div>
      </div>

      {/* Modals */}
      {showNewFolderModal && (
        <FolderModal onSave={onSaveFolder} onClose={() => setShowNewFolderModal(false)} />
      )}

      {editingFolder && (
        <FolderModal
          folder={editingFolder}
          onSave={onSaveFolder}
          onClose={() => setEditingFolder(null)}
        />
      )}

      {/* CSS for hover actions */}
      <style>{`
        [data-group="folder-item"]:hover .folder-actions {
          display: flex !important;
        }
      `}</style>
    </>
  );
};
