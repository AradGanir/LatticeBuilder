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
    </div>
  );
};
