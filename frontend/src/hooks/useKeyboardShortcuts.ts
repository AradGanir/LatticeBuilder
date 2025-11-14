/**
 * Custom hook for keyboard shortcuts
 */

import { useEffect } from 'react';
import type { Tool } from '../types';

interface KeyboardShortcutsProps {
  onDelete: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onCopy: () => void;
  onPaste: () => void;
  onSetTool: (tool: Tool) => void;
  onClearSelection: () => void;
  onShowHelp: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export const useKeyboardShortcuts = ({
  onDelete,
  onUndo,
  onRedo,
  onCopy,
  onPaste,
  onSetTool,
  onClearSelection,
  onShowHelp,
  canUndo,
  canRedo,
}: KeyboardShortcutsProps) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in input/textarea
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        return;
      }

      // Delete/Backspace - Delete selected elements
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        onDelete();
        return;
      }

      // Ctrl+Z - Undo
      if (e.ctrlKey && !e.shiftKey && e.key === 'z' && canUndo) {
        e.preventDefault();
        onUndo();
        return;
      }

      // Ctrl+Shift+Z or Ctrl+Y - Redo
      if (((e.ctrlKey && e.shiftKey && e.key === 'Z') || (e.ctrlKey && e.key === 'y')) && canRedo) {
        e.preventDefault();
        onRedo();
        return;
      }

      // Ctrl+C - Copy
      if (e.ctrlKey && e.key === 'c') {
        e.preventDefault();
        onCopy();
        return;
      }

      // Ctrl+V - Paste
      if (e.ctrlKey && e.key === 'v') {
        e.preventDefault();
        onPaste();
        return;
      }

      // Escape - Clear selection
      if (e.key === 'Escape') {
        e.preventDefault();
        onClearSelection();
        return;
      }

      // ? - Show help (Shift+/)
      if (e.key === '?') {
        e.preventDefault();
        onShowHelp();
        return;
      }

      // Tool shortcuts (only when no modifiers)
      if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
        // S - Select tool
        if (e.key === 's' || e.key === 'S') {
          e.preventDefault();
          onSetTool('select');
          return;
        }

        // N - Add Node tool
        if (e.key === 'n' || e.key === 'N') {
          e.preventDefault();
          onSetTool('addNode');
          return;
        }

        // E - Add Edge tool
        if (e.key === 'e' || e.key === 'E') {
          e.preventDefault();
          onSetTool('addEdge');
          return;
        }

        // P - Pan tool
        if (e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          onSetTool('pan');
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    onDelete,
    onUndo,
    onRedo,
    onCopy,
    onPaste,
    onSetTool,
    onClearSelection,
    onShowHelp,
    canUndo,
    canRedo,
  ]);
};
