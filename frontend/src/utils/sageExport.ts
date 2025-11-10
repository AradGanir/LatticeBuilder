/**
 * Export lattice to Sage/SageMath format
 */

import type { LatticeData } from '../types';

export const exportToSage = (lattice: LatticeData): void => {
  const sageCode = generateSageCode(lattice);

  const dataBlob = new Blob([sageCode], { type: 'text/plain' });
  const url = URL.createObjectURL(dataBlob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `lattice_${Date.now()}.sage`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const generateSageCode = (lattice: LatticeData): string => {
  const { nodes, edges } = lattice;

  // Build adjacency list: each node maps to its direct successors
  const adjacency = new Map<string, string[]>();

  // Initialize all nodes with empty arrays
  nodes.forEach(node => {
    adjacency.set(node.label, []);
  });

  // Add edges (from -> to means 'from' covers 'to', so 'from' points to 'to')
  edges.forEach(edge => {
    const fromNode = nodes.find(n => n.id === edge.from);
    const toNode = nodes.find(n => n.id === edge.to);
    if (fromNode && toNode) {
      const successors = adjacency.get(fromNode.label) || [];
      successors.push(toNode.label);
      adjacency.set(fromNode.label, successors);
    }
  });

  // Build the dictionary string
  const entries: string[] = [];
  adjacency.forEach((successors, node) => {
    const successorList = successors.map(s => `'${s}'`).join(', ');
    entries.push(`    '${node}': [${successorList}]`);
  });

  const sageCode = `P = LatticePoset({\n${entries.join(',\n')}\n})\n`;

  return sageCode;
};

export const copyToClipboard = (lattice: LatticeData): void => {
  const sageCode = generateSageCode(lattice);
  navigator.clipboard.writeText(sageCode).then(() => {
    alert('Sage code copied to clipboard!');
  }).catch(err => {
    console.error('Failed to copy:', err);
    alert('Failed to copy to clipboard');
  });
};
