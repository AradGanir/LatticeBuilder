/**
 * Generate SVG thumbnail snapshot of a lattice
 */

import type { Node, Edge } from '../types';

const THUMBNAIL_WIDTH = 200;
const THUMBNAIL_HEIGHT = 150;
const PADDING = 20;

/**
 * Generate an SVG thumbnail from lattice data
 */
export function generateThumbnail(nodes: Node[], edges: Edge[]): string {
  if (nodes.length === 0) {
    return generateEmptyThumbnail();
  }

  // Find bounding box of all nodes
  const bounds = calculateBounds(nodes);

  // Calculate scale to fit within thumbnail dimensions
  const scaleX = (THUMBNAIL_WIDTH - 2 * PADDING) / bounds.width;
  const scaleY = (THUMBNAIL_HEIGHT - 2 * PADDING) / bounds.height;
  const scale = Math.min(scaleX, scaleY, 1); // Don't scale up, only down

  // Calculate offset to center the lattice
  const offsetX = PADDING + (THUMBNAIL_WIDTH - 2 * PADDING - bounds.width * scale) / 2 - bounds.minX * scale;
  const offsetY = PADDING + (THUMBNAIL_HEIGHT - 2 * PADDING - bounds.height * scale) / 2 - bounds.minY * scale;

  // Generate SVG
  const edgesMarkup = edges
    .map((edge) => {
      const fromNode = nodes.find((n) => n.id === edge.from);
      const toNode = nodes.find((n) => n.id === edge.to);
      if (!fromNode || !toNode) return '';

      const x1 = fromNode.x * scale + offsetX;
      const y1 = fromNode.y * scale + offsetY;
      const x2 = toNode.x * scale + offsetX;
      const y2 = toNode.y * scale + offsetY;

      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#94a3b8" stroke-width="1.5" />`;
    })
    .join('\n');

  const nodesMarkup = nodes
    .map((node) => {
      const cx = node.x * scale + offsetX;
      const cy = node.y * scale + offsetY;
      const radius = 8;

      let fill = '#ffffff';
      let stroke = '#64748b';

      if (node.isBottom) {
        fill = '#dbeafe';
        stroke = '#3b82f6';
      } else if (node.isTop) {
        fill = '#fef3c7';
        stroke = '#f59e0b';
      }

      return `
        <circle cx="${cx}" cy="${cy}" r="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" />
        <text x="${cx}" y="${cy}" text-anchor="middle" dy="0.3em" font-size="8" fill="#1e293b">${escapeXml(node.label)}</text>
      `;
    })
    .join('\n');

  return `<svg width="${THUMBNAIL_WIDTH}" height="${THUMBNAIL_HEIGHT}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${THUMBNAIL_WIDTH}" height="${THUMBNAIL_HEIGHT}" fill="#fafafa" />
    ${edgesMarkup}
    ${nodesMarkup}
  </svg>`;
}

/**
 * Generate an empty thumbnail for lattices with no nodes
 */
function generateEmptyThumbnail(): string {
  return `<svg width="${THUMBNAIL_WIDTH}" height="${THUMBNAIL_HEIGHT}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${THUMBNAIL_WIDTH}" height="${THUMBNAIL_HEIGHT}" fill="#fafafa" />
    <text x="${THUMBNAIL_WIDTH / 2}" y="${THUMBNAIL_HEIGHT / 2}" text-anchor="middle" font-size="12" fill="#94a3b8">Empty Lattice</text>
  </svg>`;
}

/**
 * Calculate bounding box of all nodes
 */
function calculateBounds(nodes: Node[]): {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
} {
  const xs = nodes.map((n) => n.x);
  const ys = nodes.map((n) => n.y);

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX || 100, // Prevent zero width
    height: maxY - minY || 100, // Prevent zero height
  };
}

/**
 * Escape XML special characters
 */
function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Convert SVG string to base64 data URL
 */
export function svgToDataURL(svg: string): string {
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}
