/**
 * Context menu for node operations
 */

import { useEffect } from 'react';

interface ContextMenuProps {
  x: number;
  y: number;
  nodeId: string;
  nodeLabel: string;
  isBottom?: boolean;
  isTop?: boolean;
  onRename: (nodeId: string) => void;
  onSetBottom: (nodeId: string) => void;
  onSetTop: (nodeId: string) => void;
  onDelete: (nodeId: string) => void;
  onSelectAtLevel: (nodeId: string) => void;
  onSelectNeighbors: (nodeId: string) => void;
  onInvertSelection: () => void;
  onClose: () => void;
}

export const ContextMenu = ({
  x,
  y,
  nodeId,
  nodeLabel,
  isBottom,
  isTop,
  onRename,
  onSetBottom,
  onSetTop,
  onDelete,
  onSelectAtLevel,
  onSelectNeighbors,
  onInvertSelection,
  onClose,
}: ContextMenuProps) => {
  useEffect(() => {
    const handleClick = () => onClose();
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  return (
    <div
      className="context-menu"
      style={{
        position: 'fixed',
        left: `${x}px`,
        top: `${y}px`,
        zIndex: 1000,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="context-menu-header">
        Node: {nodeLabel}
      </div>

      <button
        className="context-menu-item"
        onClick={() => {
          onRename(nodeId);
          onClose();
        }}
      >
        Rename
      </button>

      <div className="context-menu-divider" />

      <button
        className="context-menu-item"
        onClick={() => {
          onSetBottom(nodeId);
          onClose();
        }}
      >
        {isBottom ? '[Active] ' : ''}Set as Bottom (0)
      </button>

      <button
        className="context-menu-item"
        onClick={() => {
          onSetTop(nodeId);
          onClose();
        }}
      >
        {isTop ? '[Active] ' : ''}Set as Top (1)
      </button>

      <div className="context-menu-divider" />

      <button
        className="context-menu-item"
        onClick={() => {
          onSelectAtLevel(nodeId);
          onClose();
        }}
      >
        Select All at Level
      </button>

      <button
        className="context-menu-item"
        onClick={() => {
          onSelectNeighbors(nodeId);
          onClose();
        }}
      >
        Select Neighbors
      </button>

      <button
        className="context-menu-item"
        onClick={() => {
          onInvertSelection();
          onClose();
        }}
      >
        Invert Selection
      </button>

      <div className="context-menu-divider" />

      <button
        className="context-menu-item delete"
        onClick={() => {
          onDelete(nodeId);
          onClose();
        }}
      >
        Delete
      </button>
    </div>
  );
};
