/**
 * Modal for editing lattice metadata without loading the lattice
 */

import { useState, useEffect } from 'react';
import type { SavedLattice, Folder } from '../types/storage';
import { UNCATEGORIZED_FOLDER_ID } from '../types/storage';

interface EditLatticeModalProps {
  lattice: SavedLattice;
  folders: Folder[];
  onSave: (
    id: string,
    updates: Partial<Omit<SavedLattice, 'id' | 'latticeData' | 'sageExport' | 'thumbnail'>>
  ) => Promise<void>;
  onClose: () => void;
}

export const EditLatticeModal = ({ lattice, folders, onSave, onClose }: EditLatticeModalProps) => {
  const [name, setName] = useState(lattice.name);
  const [description, setDescription] = useState(lattice.description);
  const [tagsInput, setTagsInput] = useState(lattice.tags.join(', '));
  const [folderId, setFolderId] = useState(lattice.folderId);
  const [notes, setNotes] = useState(lattice.notes);
  const [executionResults, setExecutionResults] = useState(lattice.executionResults || '');
  const [dateCreated, setDateCreated] = useState(lattice.dateCreated);
  const [dateModified, setDateModified] = useState(Date.now());
  const [isSaving, setIsSaving] = useState(false);
  const [showResultsPreview, setShowResultsPreview] = useState(true);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const handleSave = async () => {
    if (!name.trim()) {
      alert('Please enter a name for the lattice');
      return;
    }

    setIsSaving(true);
    try {
      const tags = tagsInput
        .split(',')
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0);

      await onSave(lattice.id, {
        name: name.trim(),
        description: description.trim(),
        tags,
        folderId,
        dateCreated,
        dateModified,
        notes: notes.trim(),
        executionResults: executionResults.trim() || undefined,
      });

      onClose();
    } catch (error) {
      console.error('Error saving:', error);
      alert('Failed to save changes');
    } finally {
      setIsSaving(false);
    }
  };

  const formatDateForInput = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toISOString().slice(0, 16); // Format: YYYY-MM-DDTHH:mm
  };

  const parseDateFromInput = (dateString: string) => {
    return new Date(dateString).getTime();
  };

  return (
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
        zIndex: 10001, // Higher than library modal
      }}
    >
      <div
        className="edit-lattice-modal"
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'white',
          padding: '30px',
          borderRadius: '8px',
          width: '600px',
          maxHeight: '80vh',
          overflowY: 'auto',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        }}
      >
        <h2 style={{ marginTop: 0, marginBottom: '20px' }}>Edit Lattice Metadata</h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {/* Name */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 500 }}>
              Name <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Example Lattice 1"
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                fontSize: '14px',
              }}
              autoFocus
            />
          </div>

          {/* Description */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 500 }}>
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of this lattice..."
              rows={2}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                fontSize: '14px',
                resize: 'vertical',
              }}
            />
          </div>

          {/* Tags */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 500 }}>
              Tags
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="e.g., saturated, example, research"
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                fontSize: '14px',
              }}
            />
            <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
              Separate tags with commas
            </div>
          </div>

          {/* Folder */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 500 }}>
              Folder
            </label>
            <select
              value={folderId}
              onChange={(e) => setFolderId(e.target.value)}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                fontSize: '14px',
              }}
            >
              <option value={UNCATEGORIZED_FOLDER_ID}>Uncategorized</option>
              {folders.map((folder) => (
                <option key={folder.id} value={folder.id}>
                  {folder.icon} {folder.name}
                </option>
              ))}
            </select>
          </div>

          {/* Dates */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 500 }}>
                Date Created
              </label>
              <input
                type="datetime-local"
                value={formatDateForInput(dateCreated)}
                onChange={(e) => setDateCreated(parseDateFromInput(e.target.value))}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #d1d5db',
                  borderRadius: '4px',
                  fontSize: '14px',
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 500 }}>
                Date Modified
              </label>
              <input
                type="datetime-local"
                value={formatDateForInput(dateModified)}
                onChange={(e) => setDateModified(parseDateFromInput(e.target.value))}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #d1d5db',
                  borderRadius: '4px',
                  fontSize: '14px',
                }}
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 500 }}>
              Research Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any observations, ideas, or notes about this lattice..."
              rows={4}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                fontSize: '14px',
                resize: 'vertical',
              }}
            />
          </div>

          {/* Execution Results */}
          <div
            style={{
              border: executionResults ? '2px solid #dcfce7' : '1px solid #d1d5db',
              borderRadius: '6px',
              padding: '12px',
              backgroundColor: executionResults ? '#f0fdf4' : 'white',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <label style={{ fontWeight: 600, flex: 1, display: 'flex', alignItems: 'center', gap: '8px' }}>
                Sage Execution Results
                {executionResults && (
                  <span
                    style={{
                      backgroundColor: '#dcfce7',
                      color: '#15803d',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: 600,
                    }}
                  >
                    ✓ Has Results
                  </span>
                )}
              </label>
              {executionResults && (
                <button
                  type="button"
                  onClick={() => setShowResultsPreview(!showResultsPreview)}
                  style={{
                    padding: '4px 12px',
                    backgroundColor: '#e0f2fe',
                    color: '#0369a1',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 500,
                  }}
                >
                  {showResultsPreview ? 'Hide Preview' : 'Show Preview'}
                </button>
              )}
            </div>

            {executionResults && showResultsPreview && (
              <div
                style={{
                  marginBottom: '10px',
                  padding: '12px',
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '4px',
                  maxHeight: '300px',
                  overflowY: 'auto',
                }}
              >
                <div
                  style={{
                    fontSize: '11px',
                    color: '#6b7280',
                    marginBottom: '8px',
                    fontWeight: 500,
                  }}
                >
                  PREVIEW:
                </div>
                <pre
                  style={{
                    margin: 0,
                    fontSize: '12px',
                    fontFamily: 'monospace',
                    whiteSpace: 'pre-wrap',
                    wordWrap: 'break-word',
                    color: '#1f2937',
                    lineHeight: '1.5',
                  }}
                >
                  {executionResults}
                </pre>
              </div>
            )}

            <textarea
              value={executionResults}
              onChange={(e) => setExecutionResults(e.target.value)}
              placeholder="Sage script execution results will appear here when you run scripts from the library or save from the main canvas..."
              rows={executionResults ? 6 : 3}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                fontSize: '12px',
                fontFamily: 'monospace',
                resize: 'vertical',
                backgroundColor: 'white',
              }}
            />
            <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '6px' }}>
              {executionResults
                ? `${executionResults.length} characters • ${executionResults.split('\n').length} lines`
                : 'No execution results yet'}
            </div>
          </div>

          {/* Info */}
          <div
            style={{
              backgroundColor: '#f0f9ff',
              padding: '10px',
              borderRadius: '4px',
              fontSize: '13px',
              color: '#0369a1',
            }}
          >
            Lattice structure: {lattice.latticeData.nodes.length} nodes,{' '}
            {lattice.latticeData.edges.length} edges
          </div>
        </div>

        {/* Buttons */}
        <div
          style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}
        >
          <button
            onClick={onClose}
            disabled={isSaving}
            style={{
              padding: '8px 16px',
              backgroundColor: '#e5e7eb',
              color: '#374151',
              border: 'none',
              borderRadius: '4px',
              cursor: isSaving ? 'not-allowed' : 'pointer',
              fontSize: '14px',
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving || !name.trim()}
            style={{
              padding: '8px 16px',
              backgroundColor: isSaving || !name.trim() ? '#d1d5db' : '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: isSaving || !name.trim() ? 'not-allowed' : 'pointer',
              fontSize: '14px',
            }}
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};
