/**
 * Pre-configured lattice templates
 */

import type { Node, Edge, LatticeData } from '../types';
import { generateNodeId, generateEdgeId, resetCounters } from './idGenerator';

export interface LatticeTemplate {
  name: string;
  description: string;
  generate: (params?: any) => LatticeData;
}

/**
 * Generate a 1-n-n-1 lattice configuration
 * Bottom: 0
 * Middle layer 1: a_1, a_2, ..., a_n
 * Middle layer 2: b_1, b_2, ..., b_n
 * Top: 1
 * Relations: 0 → a_i → b_i → 1 for each i
 */
export const generate1nn1Lattice = (n: number): LatticeData => {
  resetCounters();

  const nodes: Node[] = [];
  const edges: Edge[] = [];

  // Canvas dimensions for layout
  const canvasWidth = 800;
  const canvasHeight = 600;
  const horizontalSpacing = Math.min(100, canvasWidth / (n + 2));

  // Calculate starting x position to center the nodes
  const startX = (canvasWidth - (n - 1) * horizontalSpacing) / 2;

  // Bottom node (0)
  const bottomNode: Node = {
    id: generateNodeId(),
    label: '0',
    x: canvasWidth / 2,
    y: canvasHeight - 100,
    rank: 0,
    isBottom: true,
    meta: {},
  };
  nodes.push(bottomNode);

  // Middle layer 1 (a_i nodes)
  const aNodes: Node[] = [];
  for (let i = 1; i <= n; i++) {
    const aNode: Node = {
      id: generateNodeId(),
      label: `a${i}`,
      x: startX + (i - 1) * horizontalSpacing,
      y: canvasHeight - 250,
      rank: 1,
      meta: {},
    };
    nodes.push(aNode);
    aNodes.push(aNode);

    // Edge from 0 to a_i
    edges.push({
      id: generateEdgeId(),
      from: bottomNode.id,
      to: aNode.id,
      type: 'cover',
    });
  }

  // Middle layer 2 (b_i nodes)
  const bNodes: Node[] = [];
  for (let i = 1; i <= n; i++) {
    const bNode: Node = {
      id: generateNodeId(),
      label: `b${i}`,
      x: startX + (i - 1) * horizontalSpacing,
      y: canvasHeight - 400,
      rank: 2,
      meta: {},
    };
    nodes.push(bNode);
    bNodes.push(bNode);

    // Edge from a_i to b_i
    edges.push({
      id: generateEdgeId(),
      from: aNodes[i - 1].id,
      to: bNode.id,
      type: 'cover',
    });
  }

  // Top node (1)
  const topNode: Node = {
    id: generateNodeId(),
    label: '1',
    x: canvasWidth / 2,
    y: 100,
    rank: 3,
    isTop: true,
    meta: {},
  };
  nodes.push(topNode);

  // Edges from b_i to 1
  for (let i = 0; i < n; i++) {
    edges.push({
      id: generateEdgeId(),
      from: bNodes[i].id,
      to: topNode.id,
      type: 'cover',
    });
  }

  return {
    nodes,
    edges,
    properties: {
      template: '1-n-n-1',
      n,
    },
  };
};

/**
 * Generate a 1-n-n-1 lattice with a_1 connected to all b_i
 * Bottom: 0
 * Middle layer 1: a_1, a_2, ..., a_n
 * Middle layer 2: b_1, b_2, ..., b_n
 * Top: 1
 * Relations: 0 → a_i for all i, a_i → b_i for all i, a_1 → b_j for all j, b_i → 1 for all i
 */
export const generate1nn1WithA1ToAllB = (n: number): LatticeData => {
  resetCounters();

  const nodes: Node[] = [];
  const edges: Edge[] = [];

  // Canvas dimensions for layout
  const canvasWidth = 800;
  const canvasHeight = 600;
  const horizontalSpacing = Math.min(100, canvasWidth / (n + 2));

  // Calculate starting x position to center the nodes
  const startX = (canvasWidth - (n - 1) * horizontalSpacing) / 2;

  // Bottom node (0)
  const bottomNode: Node = {
    id: generateNodeId(),
    label: '0',
    x: canvasWidth / 2,
    y: canvasHeight - 100,
    rank: 0,
    isBottom: true,
    meta: {},
  };
  nodes.push(bottomNode);

  // Middle layer 1 (a_i nodes)
  const aNodes: Node[] = [];
  for (let i = 1; i <= n; i++) {
    const aNode: Node = {
      id: generateNodeId(),
      label: `a${i}`,
      x: startX + (i - 1) * horizontalSpacing,
      y: canvasHeight - 250,
      rank: 1,
      meta: {},
    };
    nodes.push(aNode);
    aNodes.push(aNode);

    // Edge from 0 to a_i
    edges.push({
      id: generateEdgeId(),
      from: bottomNode.id,
      to: aNode.id,
      type: 'cover',
    });
  }

  // Middle layer 2 (b_i nodes)
  const bNodes: Node[] = [];
  for (let i = 1; i <= n; i++) {
    const bNode: Node = {
      id: generateNodeId(),
      label: `b${i}`,
      x: startX + (i - 1) * horizontalSpacing,
      y: canvasHeight - 400,
      rank: 2,
      meta: {},
    };
    nodes.push(bNode);
    bNodes.push(bNode);

    // Edge from a_i to b_i
    edges.push({
      id: generateEdgeId(),
      from: aNodes[i - 1].id,
      to: bNode.id,
      type: 'cover',
    });
  }

  // Additional edges from a_1 to all b_i (except b_1 which is already connected)
  for (let i = 1; i < n; i++) {
    edges.push({
      id: generateEdgeId(),
      from: aNodes[0].id,  // a_1
      to: bNodes[i].id,    // b_{i+1}
      type: 'cover',
    });
  }

  // Top node (1)
  const topNode: Node = {
    id: generateNodeId(),
    label: '1',
    x: canvasWidth / 2,
    y: 100,
    rank: 3,
    isTop: true,
    meta: {},
  };
  nodes.push(topNode);

  // Edges from b_i to 1
  for (let i = 0; i < n; i++) {
    edges.push({
      id: generateEdgeId(),
      from: bNodes[i].id,
      to: topNode.id,
      type: 'cover',
    });
  }

  return {
    nodes,
    edges,
    properties: {
      template: '1-n-n-1-a1-to-all-b',
      n,
    },
  };
};

/**
 * Available lattice templates
 */
export const latticeTemplates: LatticeTemplate[] = [
  {
    name: '1-n-n-1 Straight Up',
    description: 'Diamond-like lattice with n parallel chains',
    generate: () => {
      const nStr = prompt('Enter the number of chains (n):', '3');
      if (!nStr) return { nodes: [], edges: [], properties: {} };
      const n = parseInt(nStr, 10);
      if (isNaN(n) || n < 1) {
        alert('Please enter a valid positive number');
        return { nodes: [], edges: [], properties: {} };
      }
      return generate1nn1Lattice(n);
    },
  },
  {
    name: '1-n-n-1 with a₁ to all b',
    description: 'Lattice where a_i → b_i for all i, and a_1 → b_j for all j',
    generate: () => {
      const nStr = prompt('Enter the number of chains (n):', '3');
      if (!nStr) return { nodes: [], edges: [], properties: {} };
      const n = parseInt(nStr, 10);
      if (isNaN(n) || n < 1) {
        alert('Please enter a valid positive number');
        return { nodes: [], edges: [], properties: {} };
      }
      return generate1nn1WithA1ToAllB(n);
    },
  },
];
