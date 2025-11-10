/**
 * Import lattice from Sage/SageMath format
 */

import type { LatticeData, Node, Edge } from '../types';
import { generateNodeId, generateEdgeId, resetCounters } from './idGenerator';

/**
 * Parse Sage code and convert it to LatticeData
 * Expected format:
 * P = LatticePoset({
 *     'node1': ['successor1', 'successor2'],
 *     'node2': ['successor3'],
 *     ...
 * })
 */
export const parseSageCode = (sageCode: string): LatticeData | null => {
  try {
    // Extract the dictionary content between { and }
    const dictMatch = sageCode.match(/\{([^}]+)\}/s);
    if (!dictMatch) {
      throw new Error('Could not find dictionary in Sage code');
    }

    const dictContent = dictMatch[1];

    // Parse each line to build adjacency map
    const adjacency = new Map<string, string[]>();

    // Match lines like: 'node': ['succ1', 'succ2']
    const lineRegex = /['"]([^'"]+)['"]\s*:\s*\[([^\]]*)\]/g;
    let match;

    while ((match = lineRegex.exec(dictContent)) !== null) {
      const node = match[1];
      const successorsStr = match[2];

      // Parse successors
      const successors: string[] = [];
      if (successorsStr.trim()) {
        const succMatches = successorsStr.matchAll(/['"]([^'"]+)['"]/g);
        for (const succMatch of succMatches) {
          successors.push(succMatch[1]);
        }
      }

      adjacency.set(node, successors);
    }

    if (adjacency.size === 0) {
      throw new Error('No nodes found in Sage code');
    }

    return buildLatticeFromAdjacency(adjacency);
  } catch (error) {
    console.error('Failed to parse Sage code:', error);
    return null;
  }
};

/**
 * Build LatticeData from adjacency map
 */
const buildLatticeFromAdjacency = (adjacency: Map<string, string[]>): LatticeData => {
  resetCounters();

  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const nodeMap = new Map<string, Node>();

  // Collect all unique node labels
  const allLabels = new Set<string>();
  adjacency.forEach((successors, label) => {
    allLabels.add(label);
    successors.forEach(s => allLabels.add(s));
  });

  // Calculate ranks using topological sort
  const ranks = calculateRanks(adjacency, Array.from(allLabels));

  // Create nodes with automatic layout
  const labelArray = Array.from(allLabels).sort();
  const canvasWidth = 800;
  const canvasHeight = 600;

  // Group nodes by rank
  const nodesByRank = new Map<number, string[]>();
  labelArray.forEach(label => {
    const rank = ranks.get(label) || 0;
    if (!nodesByRank.has(rank)) {
      nodesByRank.set(rank, []);
    }
    nodesByRank.get(rank)!.push(label);
  });

  const maxRank = Math.max(...Array.from(nodesByRank.keys()));
  const verticalSpacing = maxRank > 0 ? (canvasHeight - 200) / maxRank : 0;

  // Create nodes with positions
  nodesByRank.forEach((labels, rank) => {
    const y = canvasHeight - 100 - rank * verticalSpacing;
    const horizontalSpacing = labels.length > 1 ? (canvasWidth - 200) / (labels.length - 1) : 0;
    const startX = labels.length === 1 ? canvasWidth / 2 : 100;

    labels.forEach((label, index) => {
      const x = startX + index * horizontalSpacing;

      const node: Node = {
        id: generateNodeId(),
        label,
        x,
        y,
        rank,
        isBottom: rank === 0,
        isTop: rank === maxRank,
        meta: {},
      };

      nodes.push(node);
      nodeMap.set(label, node);
    });
  });

  // Create edges from adjacency
  adjacency.forEach((successors, fromLabel) => {
    const fromNode = nodeMap.get(fromLabel);
    if (!fromNode) return;

    successors.forEach(toLabel => {
      const toNode = nodeMap.get(toLabel);
      if (!toNode) return;

      edges.push({
        id: generateEdgeId(),
        from: fromNode.id,
        to: toNode.id,
        type: 'cover',
      });
    });
  });

  return {
    nodes,
    edges,
    properties: {
      imported: true,
      importDate: new Date().toISOString(),
    },
  };
};

/**
 * Calculate node ranks (levels) using topological sort
 */
const calculateRanks = (adjacency: Map<string, string[]>, allLabels: string[]): Map<string, number> => {
  const ranks = new Map<string, number>();
  const inDegree = new Map<string, number>();

  // Initialize in-degrees
  allLabels.forEach(label => {
    inDegree.set(label, 0);
  });

  // Calculate in-degrees
  adjacency.forEach((successors) => {
    successors.forEach(succ => {
      inDegree.set(succ, (inDegree.get(succ) || 0) + 1);
    });
  });

  // Find all nodes with in-degree 0 (bottom nodes)
  const queue: string[] = [];
  allLabels.forEach(label => {
    if (inDegree.get(label) === 0) {
      queue.push(label);
      ranks.set(label, 0);
    }
  });

  // BFS to assign ranks
  while (queue.length > 0) {
    const current = queue.shift()!;
    const currentRank = ranks.get(current) || 0;
    const successors = adjacency.get(current) || [];

    successors.forEach(succ => {
      const newInDegree = (inDegree.get(succ) || 0) - 1;
      inDegree.set(succ, newInDegree);

      // Update rank to be max of current rank + 1
      const newRank = currentRank + 1;
      ranks.set(succ, Math.max(ranks.get(succ) || 0, newRank));

      if (newInDegree === 0) {
        queue.push(succ);
      }
    });
  }

  return ranks;
};

/**
 * Prompt user to paste Sage code and import it
 */
export const importFromSagePrompt = (): LatticeData | null => {
  const sageCode = prompt(
    'Paste your Sage lattice code:\n\nExample:\nP = LatticePoset({\n  \'0\': [\'a1\', \'a2\'],\n  \'a1\': [\'1\'],\n  \'a2\': [\'1\']\n})'
  );

  if (!sageCode) {
    return null;
  }

  const lattice = parseSageCode(sageCode);

  if (!lattice) {
    alert('Failed to parse Sage code. Please check the format.');
    return null;
  }

  return lattice;
};
