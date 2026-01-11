/**
 * Modal for viewing lattice execution results and notes (read-only)
 */

import { useEffect } from 'react';
import type { SavedLattice } from '../types/storage';

interface ViewLatticeModalProps {
  lattice: SavedLattice;
  onClose: () => void;
  onEdit?: () => void;
}

export const ViewLatticeModal = ({ lattice, onClose, onEdit }: ViewLatticeModalProps) => {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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
        zIndex: 10001,
      }}
    >
      <div
        className="view-lattice-modal"
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          width: '90%',
          maxWidth: '900px',
          maxHeight: '85vh',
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
            backgroundColor: 'white',
          }}
        >
          <h2 style={{ margin: 0, marginBottom: '8px' }}>{lattice.name}</h2>
          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>
            {lattice.description || 'No description'}
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '13px', color: '#6b7280' }}>
              {lattice.latticeData.nodes.length} nodes, {lattice.latticeData.edges.length} edges
            </span>
            {lattice.tags.length > 0 && (
              <>
                <span style={{ color: '#d1d5db' }}>•</span>
                {lattice.tags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      backgroundColor: '#e0f2fe',
                      color: '#0369a1',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: 500,
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Content */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '30px',
            display: 'flex',
            flexDirection: 'column',
            gap: '25px',
          }}
        >
          {/* Thumbnail Preview */}
          {lattice.thumbnail && (
            <div>
              <h3 style={{ margin: 0, marginBottom: '10px', fontSize: '16px', fontWeight: 600 }}>
                Lattice Preview
              </h3>
              <div
                style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: '6px',
                  padding: '15px',
                  backgroundColor: '#fafafa',
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <img
                  src={lattice.thumbnail}
                  alt={lattice.name}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '300px',
                  }}
                />
              </div>
            </div>
          )}

          {/* Execution Results */}
          {lattice.executionResults ? (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>
                  Sage Execution Results
                </h3>
                <span
                  style={{
                    backgroundColor: '#dcfce7',
                    color: '#15803d',
                    padding: '3px 10px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    fontWeight: 600,
                  }}
                >
                  ✓ Results Available
                </span>
              </div>
              <div
                style={{
                  border: '2px solid #dcfce7',
                  borderRadius: '6px',
                  padding: '15px',
                  backgroundColor: '#f0fdf4',
                }}
              >
                <pre
                  style={{
                    margin: 0,
                    fontSize: '12px',
                    fontFamily: 'monospace',
                    whiteSpace: 'pre-wrap',
                    wordWrap: 'break-word',
                    color: '#1f2937',
                    lineHeight: '1.6',
                    maxHeight: '400px',
                    overflowY: 'auto',
                  }}
                >
                  {lattice.executionResults}
                </pre>
                <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #dcfce7' }}>
                  {lattice.executionResults.length} characters • {lattice.executionResults.split('\n').length} lines
                </div>
              </div>
            </div>
          ) : (
            <div>
              <h3 style={{ margin: 0, marginBottom: '10px', fontSize: '16px', fontWeight: 600 }}>
                Sage Execution Results
              </h3>
              <div
                style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: '6px',
                  padding: '30px',
                  backgroundColor: '#f9fafb',
                  textAlign: 'center',
                  color: '#6b7280',
                  fontSize: '14px',
                }}
              >
                No execution results saved for this lattice yet.
              </div>
            </div>
          )}

          {/* Research Notes */}
          {lattice.notes ? (
            <div>
              <h3 style={{ margin: 0, marginBottom: '10px', fontSize: '16px', fontWeight: 600 }}>
                Research Notes
              </h3>
              <div
                style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: '6px',
                  padding: '15px',
                  backgroundColor: '#fffbeb',
                  fontSize: '14px',
                  color: '#374151',
                  whiteSpace: 'pre-wrap',
                  lineHeight: '1.6',
                }}
              >
                {lattice.notes}
              </div>
            </div>
          ) : (
            <div>
              <h3 style={{ margin: 0, marginBottom: '10px', fontSize: '16px', fontWeight: 600 }}>
                Research Notes
              </h3>
              <div
                style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: '6px',
                  padding: '30px',
                  backgroundColor: '#f9fafb',
                  textAlign: 'center',
                  color: '#6b7280',
                  fontSize: '14px',
                }}
              >
                No research notes for this lattice yet.
              </div>
            </div>
          )}

          {/* Metadata */}
          <div>
            <h3 style={{ margin: 0, marginBottom: '10px', fontSize: '16px', fontWeight: 600 }}>
              Metadata
            </h3>
            <div
              style={{
                border: '1px solid #e5e7eb',
                borderRadius: '6px',
                padding: '15px',
                backgroundColor: '#f0f9ff',
                fontSize: '13px',
                color: '#374151',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px',
              }}
            >
              <div>
                <strong>Created:</strong> {formatDate(lattice.dateCreated)}
              </div>
              <div>
                <strong>Modified:</strong> {formatDate(lattice.dateModified)}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '20px 30px',
            borderTop: '1px solid #e5e7eb',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '10px',
            backgroundColor: 'white',
          }}
        >
          {onEdit && (
            <button
              onClick={onEdit}
              style={{
                padding: '8px 16px',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 500,
              }}
            >
              Edit Metadata
            </button>
          )}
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
    </div>
  );
};
