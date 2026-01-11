/**
 * Modal for saving a lattice with metadata
 */

import { useState, useEffect } from 'react';
import type { LatticeData, Folder } from '../types/storage';
import { UNCATEGORIZED_FOLDER_ID } from '../types/storage';

interface SaveLatticeModalProps {
  latticeData: LatticeData;
  folders: Folder[];
  sageResults?: Array<{scriptName: string; result: string; timestamp: number; success: boolean; useJoinClosed: boolean}>;
  onClearSageResults?: () => void;
  onSave: (data: {
    name: string;
    description: string;
    tags: string[];
    folderId: string;
    dateCreated: number;
    dateModified: number;
    notes: string;
    executionResults?: string;
  }) => Promise<void>;
  onClose: () => void;
  existingData?: {
    name: string;
    description: string;
    tags: string[];
    folderId: string;
    dateCreated: number;
    dateModified: number;
    notes: string;
    executionResults?: string;
  };
}

export const SaveLatticeModal = ({
  latticeData,
  folders,
  sageResults,
  onClearSageResults,
  onSave,
  onClose,
  existingData,
}: SaveLatticeModalProps) => {
  const now = Date.now();

  // Format sage results for initial value
  const formattedSageResults = sageResults && sageResults.length > 0
    ? sageResults.map((r, idx) => {
        const date = new Date(r.timestamp).toLocaleString();
        const mode = r.useJoinClosed ? 'Join-Closed (Saturated)' : 'Meet-Closed (Cosaturated)';
        return `=== Result ${idx + 1}: ${r.scriptName} ===\nExecuted: ${date}\nStatus: ${r.success ? 'Success' : 'Error'}\nMode: ${mode}\n\n${r.result}\n`;
      }).join('\n' + '='.repeat(80) + '\n\n')
    : '';

  const [name, setName] = useState(existingData?.name || '');
  const [description, setDescription] = useState(existingData?.description || '');
  const [tagsInput, setTagsInput] = useState(existingData?.tags.join(', ') || '');
  const [folderId, setFolderId] = useState(existingData?.folderId || UNCATEGORIZED_FOLDER_ID);
  const [notes, setNotes] = useState(existingData?.notes || '');
  const [executionResults, setExecutionResults] = useState(
    existingData?.executionResults || formattedSageResults
  );
  const [dateCreated, setDateCreated] = useState(
    existingData?.dateCreated || now
  );
  const [dateModified, setDateModified] = useState(now);
  const [isSaving, setIsSaving] = useState(false);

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
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);

      await onSave({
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
      alert('Failed to save lattice');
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
        zIndex: 10000,
      }}
    >
      <div
        className="save-lattice-modal"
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
        <h2 style={{ marginTop: 0, marginBottom: '20px' }}>
          {existingData ? 'Update Lattice' : 'Save Lattice'}
        </h2>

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

          {/* Captured Sage Results */}
          {sageResults && sageResults.length > 0 && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                <label style={{ fontWeight: 500 }}>
                  Captured Sage Results ({sageResults.length})
                </label>
                {onClearSageResults && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Clear all captured results?')) {
                        onClearSageResults();
                        setExecutionResults('');
                      }
                    }}
                    style={{
                      padding: '4px 8px',
                      backgroundColor: '#fee2e2',
                      color: '#dc2626',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '12px',
                      fontWeight: 500,
                    }}
                  >
                    Clear Results
                  </button>
                )}
              </div>
              <div
                style={{
                  maxHeight: '200px',
                  overflowY: 'auto',
                  border: '1px solid #d1d5db',
                  borderRadius: '4px',
                  padding: '10px',
                  backgroundColor: '#f9fafb',
                }}
              >
                {sageResults.map((result, idx) => (
                  <div
                    key={idx}
                    style={{
                      marginBottom: idx < sageResults.length - 1 ? '10px' : 0,
                      paddingBottom: idx < sageResults.length - 1 ? '10px' : 0,
                      borderBottom: idx < sageResults.length - 1 ? '1px solid #e5e7eb' : 'none',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px', flexWrap: 'wrap' }}>
                      <span
                        style={{
                          backgroundColor: result.success ? '#dcfce7' : '#fee2e2',
                          color: result.success ? '#15803d' : '#dc2626',
                          padding: '2px 8px',
                          borderRadius: '10px',
                          fontSize: '11px',
                          fontWeight: 600,
                        }}
                      >
                        {result.success ? 'SUCCESS' : 'ERROR'}
                      </span>
                      <span style={{ fontWeight: 600, fontSize: '13px' }}>
                        {result.scriptName}
                      </span>
                      <span
                        style={{
                          backgroundColor: result.useJoinClosed ? '#fef3c7' : '#e0f2fe',
                          color: result.useJoinClosed ? '#92400e' : '#0369a1',
                          padding: '2px 8px',
                          borderRadius: '10px',
                          fontSize: '10px',
                          fontWeight: 500,
                        }}
                      >
                        {result.useJoinClosed ? 'Join-Closed' : 'Meet-Closed'}
                      </span>
                      <span style={{ fontSize: '11px', color: '#6b7280' }}>
                        {new Date(result.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <pre
                      style={{
                        margin: 0,
                        fontSize: '11px',
                        fontFamily: 'monospace',
                        whiteSpace: 'pre-wrap',
                        wordWrap: 'break-word',
                        color: '#374151',
                        maxHeight: '80px',
                        overflow: 'auto',
                      }}
                    >
                      {result.result.slice(0, 200)}{result.result.length > 200 ? '...' : ''}
                    </pre>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '5px' }}>
                These results will be automatically included when you save
              </div>
            </div>
          )}

          {/* Execution Results */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 500 }}>
              Execution Results (Optional)
            </label>
            <textarea
              value={executionResults}
              onChange={(e) => setExecutionResults(e.target.value)}
              placeholder="Paste Sage script execution results here..."
              rows={3}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                fontSize: '12px',
                fontFamily: 'monospace',
                resize: 'vertical',
              }}
            />
            <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
              {sageResults && sageResults.length > 0
                ? 'Auto-populated from captured results. You can edit or add more.'
                : 'Or paste results manually here'}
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
            Lattice structure: {latticeData.nodes.length} nodes, {latticeData.edges.length} edges
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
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
            {isSaving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
};
