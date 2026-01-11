/**
 * Card component for displaying a saved lattice in the gallery
 */

import type { SavedLattice } from '../types/storage';

interface LatticeCardProps {
  lattice: SavedLattice;
  onLoad: (lattice: SavedLattice) => void;
  onEdit: (lattice: SavedLattice) => void;
  onView: (lattice: SavedLattice) => void;
  onRunSage: (lattice: SavedLattice) => void;
  onDelete: (id: string) => void;
}

export const LatticeCard = ({ lattice, onLoad, onEdit, onView, onRunSage, onDelete }: LatticeCardProps) => {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Delete "${lattice.name}"?`)) {
      onDelete(lattice.id);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(lattice);
  };

  const handleRunSage = (e: React.MouseEvent) => {
    e.stopPropagation();
    onRunSage(lattice);
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div
      onClick={() => onView(lattice)}
      style={{
        border: '1px solid #d1d5db',
        borderRadius: '8px',
        padding: '15px',
        cursor: 'pointer',
        backgroundColor: 'white',
        transition: 'all 0.2s',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
        e.currentTarget.style.borderColor = '#3b82f6';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.borderColor = '#d1d5db';
      }}
    >
      {/* Thumbnail */}
      {lattice.thumbnail && (
        <div
          style={{
            width: '100%',
            height: '150px',
            backgroundColor: '#fafafa',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <img
            src={lattice.thumbnail}
            alt={lattice.name}
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
            }}
          />
        </div>
      )}

      {/* Name */}
      <div
        style={{
          fontWeight: 600,
          fontSize: '16px',
          color: '#1e293b',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
        title={lattice.name}
      >
        {lattice.name}
      </div>

      {/* Description */}
      {lattice.description && (
        <div
          style={{
            fontSize: '13px',
            color: '#64748b',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            minHeight: '36px',
          }}
          title={lattice.description}
        >
          {lattice.description}
        </div>
      )}

      {/* Tags */}
      {lattice.tags.length > 0 && (
        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
          {lattice.tags.slice(0, 3).map((tag, idx) => (
            <span
              key={idx}
              style={{
                backgroundColor: '#e0f2fe',
                color: '#0369a1',
                padding: '2px 8px',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: 500,
              }}
            >
              {tag}
            </span>
          ))}
          {lattice.tags.length > 3 && (
            <span
              style={{
                color: '#6b7280',
                fontSize: '11px',
                padding: '2px 8px',
              }}
            >
              +{lattice.tags.length - 3} more
            </span>
          )}
        </div>
      )}

      {/* Metadata */}
      <div
        style={{
          fontSize: '12px',
          color: '#94a3b8',
          borderTop: '1px solid #e5e7eb',
          paddingTop: '10px',
        }}
      >
        <div>Modified: {formatDate(lattice.dateModified)}</div>
        <div style={{ marginTop: '2px' }}>
          {lattice.latticeData.nodes.length} nodes, {lattice.latticeData.edges.length} edges
        </div>
        {lattice.executionResults && (
          <div
            style={{
              marginTop: '5px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <span
              style={{
                backgroundColor: '#dcfce7',
                color: '#15803d',
                padding: '2px 6px',
                borderRadius: '10px',
                fontSize: '10px',
                fontWeight: 600,
              }}
            >
              ✓ Sage Results
            </span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '8px',
          borderTop: '1px solid #e5e7eb',
          paddingTop: '10px',
        }}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            onLoad(lattice);
          }}
          style={{
            padding: '6px',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 500,
          }}
        >
          Load
        </button>
        <button
          onClick={handleEdit}
          style={{
            padding: '6px',
            backgroundColor: '#e5e7eb',
            color: '#374151',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 500,
          }}
        >
          Edit
        </button>
        <button
          onClick={handleRunSage}
          style={{
            padding: '6px',
            backgroundColor: '#dcfce7',
            color: '#15803d',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 500,
          }}
        >
          Run Sage
        </button>
        <button
          onClick={handleDelete}
          style={{
            padding: '6px',
            backgroundColor: '#fee2e2',
            color: '#dc2626',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 500,
          }}
        >
          Delete
        </button>
      </div>
    </div>
  );
};
