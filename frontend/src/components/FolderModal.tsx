/**
 * Modal for creating or editing a folder
 */

import { useState, useEffect } from 'react';
import type { Folder } from '../types/storage';

interface FolderModalProps {
  folder?: Folder; // If editing, pass existing folder
  onSave: (folder: Folder) => void;
  onClose: () => void;
}

const DEFAULT_COLORS = [
  '#ef4444', // red
  '#f59e0b', // orange
  '#eab308', // yellow
  '#22c55e', // green
  '#3b82f6', // blue
  '#a855f7', // purple
  '#ec4899', // pink
  '#64748b', // gray
];

const DEFAULT_ICONS = [
  '📁', '📂', '📊', '📈', '📉', '🗂️', '📋', '📌',
  '⭐', '🎯', '🔬', '🧪', '🔍', '📐', '🧮', '∞',
];

export const FolderModal = ({ folder, onSave, onClose }: FolderModalProps) => {
  const [name, setName] = useState(folder?.name || '');
  const [color, setColor] = useState(folder?.color || DEFAULT_COLORS[0]);
  const [icon, setIcon] = useState(folder?.icon || DEFAULT_ICONS[0]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const handleSave = () => {
    if (!name.trim()) {
      alert('Please enter a folder name');
      return;
    }

    const newFolder: Folder = {
      id: folder?.id || crypto.randomUUID(),
      name: name.trim(),
      color,
      icon,
      dateCreated: folder?.dateCreated || Date.now(),
    };

    onSave(newFolder);
    onClose();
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
        zIndex: 10002, // Higher than edit lattice modal
      }}
    >
      <div
        className="folder-modal"
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: 'white',
          padding: '30px',
          borderRadius: '8px',
          width: '450px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        }}
      >
        <h2 style={{ marginTop: 0, marginBottom: '20px' }}>
          {folder ? 'Edit Folder' : 'New Folder'}
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Name */}
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 500 }}>
              Folder Name <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Examples, Research, etc."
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

          {/* Icon */}
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>
              Icon
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gap: '8px' }}>
              {DEFAULT_ICONS.map((iconOption) => (
                <button
                  key={iconOption}
                  onClick={() => setIcon(iconOption)}
                  style={{
                    width: '40px',
                    height: '40px',
                    fontSize: '20px',
                    border: icon === iconOption ? '2px solid #3b82f6' : '1px solid #d1d5db',
                    borderRadius: '4px',
                    backgroundColor: icon === iconOption ? '#eff6ff' : 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {iconOption}
                </button>
              ))}
            </div>
          </div>

          {/* Color */}
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>
              Color
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {DEFAULT_COLORS.map((colorOption) => (
                <button
                  key={colorOption}
                  onClick={() => setColor(colorOption)}
                  style={{
                    width: '40px',
                    height: '40px',
                    backgroundColor: colorOption,
                    border: color === colorOption ? '3px solid #1e293b' : '1px solid #d1d5db',
                    borderRadius: '4px',
                    cursor: 'pointer',
                  }}
                  title={colorOption}
                />
              ))}
            </div>
          </div>

          {/* Preview */}
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>
              Preview
            </label>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px',
                backgroundColor: '#f9fafb',
                borderRadius: '4px',
                border: '1px solid #e5e7eb',
              }}
            >
              <span style={{ fontSize: '20px' }}>{icon}</span>
              <span
                style={{
                  fontSize: '14px',
                  fontWeight: 500,
                  color: color,
                }}
              >
                {name || 'Folder Name'}
              </span>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div
          style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '25px' }}
        >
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
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            style={{
              padding: '8px 16px',
              backgroundColor: !name.trim() ? '#d1d5db' : '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: !name.trim() ? 'not-allowed' : 'pointer',
              fontSize: '14px',
            }}
          >
            {folder ? 'Save Changes' : 'Create Folder'}
          </button>
        </div>
      </div>
    </div>
  );
};
