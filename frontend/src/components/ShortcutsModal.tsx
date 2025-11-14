/**
 * Keyboard shortcuts help modal
 */

import { useEffect } from 'react';

interface ShortcutsModalProps {
  onClose: () => void;
}

export const ShortcutsModal = ({ onClose }: ShortcutsModalProps) => {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const shortcuts = [
    { category: 'Tools', items: [
      { key: 'S', description: 'Select tool' },
      { key: 'N', description: 'Add Node tool' },
      { key: 'E', description: 'Add Edge tool' },
      { key: 'P', description: 'Pan tool' },
    ]},
    { category: 'Editing', items: [
      { key: 'Del / Backspace', description: 'Delete selected elements' },
      { key: 'Ctrl+Z', description: 'Undo' },
      { key: 'Ctrl+Shift+Z', description: 'Redo' },
      { key: 'Ctrl+C', description: 'Copy selected nodes' },
      { key: 'Ctrl+V', description: 'Paste copied nodes' },
    ]},
    { category: 'Selection', items: [
      { key: 'Escape', description: 'Clear selection' },
      { key: 'Shift+Click', description: 'Multi-select nodes' },
      { key: 'Click+Drag', description: 'Marquee selection (in Select tool)' },
    ]},
    { category: 'View', items: [
      { key: 'Mouse Wheel', description: 'Zoom in/out' },
    ]},
    { category: 'Context Menu', items: [
      { key: 'Right-click node', description: 'Show node context menu' },
    ]},
    { category: 'Help', items: [
      { key: '?', description: 'Show this help dialog' },
    ]},
  ];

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
        className="shortcuts-modal"
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'white',
          padding: '30px',
          borderRadius: '8px',
          maxWidth: '600px',
          maxHeight: '80vh',
          overflowY: 'auto',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        }}
      >
        <h2 style={{ marginTop: 0, marginBottom: '20px' }}>Keyboard Shortcuts</h2>

        {shortcuts.map((section) => (
          <div key={section.category} style={{ marginBottom: '25px' }}>
            <h3 style={{
              fontSize: '16px',
              fontWeight: 600,
              marginBottom: '10px',
              color: '#374151'
            }}>
              {section.category}
            </h3>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                {section.items.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #e5e7eb' }}>
                    <td style={{
                      padding: '8px 12px',
                      fontFamily: 'monospace',
                      backgroundColor: '#f9fafb',
                      fontWeight: 600,
                      width: '40%'
                    }}>
                      {item.key}
                    </td>
                    <td style={{ padding: '8px 12px' }}>
                      {item.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

        <div style={{ textAlign: 'right', marginTop: '20px' }}>
          <button
            onClick={onClose}
            style={{
              padding: '8px 16px',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
