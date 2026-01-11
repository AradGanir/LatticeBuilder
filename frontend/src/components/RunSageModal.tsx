/**
 * Modal for running Sage scripts on a saved lattice
 */

import { useState, useEffect } from 'react';
import type { SavedLattice } from '../types/storage';
import { SagePanel } from './SagePanel';

interface RunSageModalProps {
  lattice: SavedLattice;
  onSaveResults: (id: string, results: string) => Promise<void>;
  onClose: () => void;
}

interface ScriptResult {
  scriptName: string;
  timestamp: number;
  result: string;
  success: boolean;
  useJoinClosed: boolean;
}

export const RunSageModal = ({ lattice, onSaveResults, onClose }: RunSageModalProps) => {
  const [results, setResults] = useState<ScriptResult[]>([]);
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

  const handleSaveResults = async () => {
    if (results.length === 0) {
      alert('No results to save. Please run a Sage script first.');
      return;
    }

    setIsSaving(true);
    try {
      // Format all results as a single string with metadata
      const formattedResults = results.map((r, idx) => {
        const date = new Date(r.timestamp).toLocaleString();
        const mode = r.useJoinClosed ? 'Join-Closed (Saturated)' : 'Meet-Closed (Cosaturated)';
        return `=== Result ${idx + 1}: ${r.scriptName} ===\nExecuted: ${date}\nStatus: ${r.success ? 'Success' : 'Error'}\nMode: ${mode}\n\n${r.result}\n`;
      }).join('\n' + '='.repeat(80) + '\n\n');

      await onSaveResults(lattice.id, formattedResults);
      alert('Results saved successfully!');
      onClose();
    } catch (error) {
      console.error('Error saving results:', error);
      alert('Failed to save results');
    } finally {
      setIsSaving(false);
    }
  };

  // Custom wrapper to capture results from SagePanel
  const handleResultsUpdate = (scriptName: string, result: string, success: boolean, useJoinClosed: boolean) => {
    const newResult: ScriptResult = {
      scriptName,
      timestamp: Date.now(),
      result,
      success,
      useJoinClosed,
    };
    setResults(prev => [...prev, newResult]);
  };

  const handleClearResults = () => {
    if (confirm('Clear all results?')) {
      setResults([]);
    }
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
        className="run-sage-modal"
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          width: '90%',
          maxWidth: '900px',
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
          }}
        >
          <div>
            <h2 style={{ margin: 0, marginBottom: '5px' }}>Run Sage Scripts</h2>
            <div style={{ fontSize: '14px', color: '#6b7280' }}>
              {lattice.name} ({lattice.latticeData.nodes.length} nodes, {lattice.latticeData.edges.length} edges)
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={handleClearResults}
              disabled={results.length === 0}
              style={{
                padding: '8px 16px',
                backgroundColor: results.length === 0 ? '#f3f4f6' : '#fee2e2',
                color: results.length === 0 ? '#9ca3af' : '#dc2626',
                border: 'none',
                borderRadius: '4px',
                cursor: results.length === 0 ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                fontWeight: 500,
              }}
            >
              Clear Results
            </button>
            <button
              onClick={handleSaveResults}
              disabled={isSaving || results.length === 0}
              style={{
                padding: '8px 16px',
                backgroundColor: isSaving || results.length === 0 ? '#d1d5db' : '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: isSaving || results.length === 0 ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                fontWeight: 500,
              }}
            >
              {isSaving ? 'Saving...' : `Save ${results.length} Result${results.length !== 1 ? 's' : ''}`}
            </button>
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

        {/* Content */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            overflow: 'hidden',
          }}
        >
          {/* Lattice Preview */}
          <div
            style={{
              width: '300px',
              borderRight: '1px solid #e5e7eb',
              padding: '20px',
              overflowY: 'auto',
              backgroundColor: '#f9fafb',
            }}
          >
            <h3 style={{ marginTop: 0, fontSize: '16px', fontWeight: 600 }}>Lattice Preview</h3>

            {lattice.thumbnail && (
              <div
                style={{
                  marginBottom: '15px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '4px',
                  padding: '10px',
                  backgroundColor: 'white',
                }}
              >
                <img
                  src={lattice.thumbnail}
                  alt={lattice.name}
                  style={{
                    width: '100%',
                    height: 'auto',
                  }}
                />
              </div>
            )}

            <div style={{ fontSize: '13px', color: '#374151' }}>
              <div style={{ marginBottom: '10px' }}>
                <strong>Description:</strong>
                <div style={{ marginTop: '5px', color: '#6b7280' }}>
                  {lattice.description || 'No description'}
                </div>
              </div>

              {lattice.tags.length > 0 && (
                <div style={{ marginBottom: '10px' }}>
                  <strong>Tags:</strong>
                  <div style={{ marginTop: '5px', display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                    {lattice.tags.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          backgroundColor: '#eff6ff',
                          color: '#1e40af',
                          padding: '2px 8px',
                          borderRadius: '12px',
                          fontSize: '12px',
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {lattice.notes && (
                <div style={{ marginBottom: '10px' }}>
                  <strong>Notes:</strong>
                  <div style={{ marginTop: '5px', color: '#6b7280', whiteSpace: 'pre-wrap' }}>
                    {lattice.notes}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sage Panel and Results */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            {/* Sage Script Runner */}
            <div
              style={{
                borderBottom: '1px solid #e5e7eb',
                padding: '20px',
                backgroundColor: 'white',
              }}
            >
              <SagePanelWrapper
                latticeData={lattice.latticeData}
                onResultsUpdate={handleResultsUpdate}
              />
            </div>

            {/* Results Display */}
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '20px',
                backgroundColor: '#f9fafb',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>
                  Execution Results ({results.length})
                </h3>
              </div>

              {results.length === 0 ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '40px',
                    color: '#6b7280',
                    fontSize: '14px',
                  }}
                >
                  No results yet. Run a Sage script above to see results here.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  {results.map((result, idx) => (
                    <div
                      key={idx}
                      style={{
                        backgroundColor: 'white',
                        border: `2px solid ${result.success ? '#dcfce7' : '#fee2e2'}`,
                        borderRadius: '6px',
                        padding: '15px',
                      }}
                    >
                      {/* Result Header */}
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: '10px',
                          paddingBottom: '10px',
                          borderBottom: '1px solid #e5e7eb',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                          <span
                            style={{
                              backgroundColor: result.success ? '#dcfce7' : '#fee2e2',
                              color: result.success ? '#15803d' : '#dc2626',
                              padding: '4px 12px',
                              borderRadius: '12px',
                              fontSize: '12px',
                              fontWeight: 600,
                            }}
                          >
                            {result.success ? 'SUCCESS' : 'ERROR'}
                          </span>
                          <span style={{ fontWeight: 600, fontSize: '14px', color: '#374151' }}>
                            {result.scriptName}
                          </span>
                          <span
                            style={{
                              backgroundColor: result.useJoinClosed ? '#fef3c7' : '#e0f2fe',
                              color: result.useJoinClosed ? '#92400e' : '#0369a1',
                              padding: '3px 10px',
                              borderRadius: '12px',
                              fontSize: '11px',
                              fontWeight: 500,
                            }}
                          >
                            {result.useJoinClosed ? 'Join-Closed' : 'Meet-Closed'}
                          </span>
                        </div>
                        <span style={{ fontSize: '12px', color: '#6b7280' }}>
                          {new Date(result.timestamp).toLocaleString()}
                        </span>
                      </div>

                      {/* Result Content */}
                      <pre
                        style={{
                          margin: 0,
                          padding: '10px',
                          backgroundColor: '#f9fafb',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontFamily: 'monospace',
                          whiteSpace: 'pre-wrap',
                          wordWrap: 'break-word',
                          maxHeight: '300px',
                          overflowY: 'auto',
                          color: '#1f2937',
                        }}
                      >
                        {result.result}
                      </pre>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Wrapper component to integrate with SagePanel and capture results
const SagePanelWrapper = ({
  latticeData,
  onResultsUpdate,
}: {
  latticeData: any;
  onResultsUpdate: (scriptName: string, result: string, success: boolean, useJoinClosed: boolean) => void;
}) => {
  return (
    <div>
      <SagePanel
        latticeData={latticeData}
        selectedNodeIds={new Set()}
        onResultsUpdate={onResultsUpdate}
      />
      <div style={{ marginTop: '15px', fontSize: '13px', color: '#6b7280' }}>
        💡 Tip: Run scripts above. Each execution will be added to the results below.
      </div>
    </div>
  );
};
