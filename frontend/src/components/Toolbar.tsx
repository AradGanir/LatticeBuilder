/**
 * Toolbar component with tools and actions
 */

import type { Tool } from '../types';
import { latticeTemplates } from '../utils/latticeTemplates';

interface ToolbarProps {
  currentTool: Tool;
  onToolChange: (tool: Tool) => void;
  onDelete: () => void;
  onClear: () => void;
  onSave: () => void;
  onOpenLibrary: () => void;
  onExport: () => void;
  onImportSage: () => void;
  onLoadTemplate: (templateIndex: number) => void;
  fileSystemEnabled?: boolean;
  isFileSystemSupported?: boolean;
  onEnableFileSystem?: () => void;
  onDisableFileSystem?: () => void;
}

export const Toolbar = ({
  currentTool,
  onToolChange,
  onDelete,
  onClear,
  onSave,
  onOpenLibrary,
  onExport,
  onImportSage,
  onLoadTemplate,
  fileSystemEnabled = false,
  isFileSystemSupported = false,
  onEnableFileSystem,
  onDisableFileSystem,
}: ToolbarProps) => {
  const tools: { id: Tool; label: string }[] = [
    { id: 'select', label: 'Select' },
    { id: 'addNode', label: 'Add Node' },
    { id: 'addEdge', label: 'Add Edge' },
    { id: 'pan', label: 'Pan' },
  ];

  return (
    <div className="toolbar">
      <div className="toolbar-section">
        <h3>Tools</h3>
        {tools.map(tool => (
          <button
            key={tool.id}
            className={`tool-button ${currentTool === tool.id ? 'active' : ''}`}
            onClick={() => onToolChange(tool.id)}
            title={tool.label}
          >
            {tool.label}
          </button>
        ))}
      </div>

      <div className="toolbar-section">
        <h3>Actions</h3>
        <button className="action-button delete" onClick={onDelete}>
          Delete Selected
        </button>
        <button className="action-button" onClick={onClear}>
          Clear Canvas
        </button>
      </div>

      <div className="toolbar-section">
        <h3>Templates</h3>
        {latticeTemplates.map((template, index) => (
          <button
            key={template.name}
            className="action-button"
            onClick={() => onLoadTemplate(index)}
            title={template.description}
          >
            {template.name}
          </button>
        ))}
      </div>

      <div className="toolbar-section">
        <h3>File</h3>
        <button className="action-button" onClick={onSave}>
          Save
        </button>
        <button className="action-button" onClick={onOpenLibrary}>
          Library
        </button>
        <button className="action-button" onClick={onExport}>
          Export Sage
        </button>
        <button className="action-button" onClick={onImportSage}>
          Import Sage
        </button>
      </div>

      <div className="toolbar-section">
        <h3>Storage</h3>
        {fileSystemEnabled ? (
          <>
            <div style={{
              fontSize: '12px',
              color: '#15803d',
              marginBottom: '8px',
              padding: '4px 8px',
              backgroundColor: '#dcfce7',
              borderRadius: '4px'
            }}>
              ✓ File System Active
            </div>
            <button
              className="action-button"
              onClick={onDisableFileSystem}
              title="Switch back to browser storage"
            >
              Use Browser Storage
            </button>
          </>
        ) : (
          <>
            <button
              className="action-button"
              onClick={onEnableFileSystem}
              disabled={!isFileSystemSupported}
              title={isFileSystemSupported
                ? "Save lattices as local files on your computer"
                : "File System Access API not supported in this browser"}
              style={{
                opacity: isFileSystemSupported ? 1 : 0.5,
                cursor: isFileSystemSupported ? 'pointer' : 'not-allowed'
              }}
            >
              Use Local Files
            </button>
            {!isFileSystemSupported && (
              <div style={{
                fontSize: '11px',
                color: '#dc2626',
                marginTop: '6px',
                padding: '4px',
                lineHeight: '1.3'
              }}>
                Not supported in this browser. Use Chrome, Edge, or Safari 15.2+
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
