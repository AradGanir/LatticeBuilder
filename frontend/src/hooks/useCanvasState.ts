/**
 * Custom hook for managing canvas state (nodes, edges, selections)
 */

import { useState, useCallback } from 'react';
import type { Node, Edge, LatticeData, Tool } from '../types';
import { generateNodeId, generateEdgeId } from '../utils/idGenerator';

export const useCanvasState = () => {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [selectedNodeIds, setSelectedNodeIds] = useState<Set<string>>(new Set());
  const [selectedEdgeIds, setSelectedEdgeIds] = useState<Set<string>>(new Set());
  const [currentTool, setCurrentTool] = useState<Tool>('select');

  // Node operations
  const addNode = useCallback((x: number, y: number, label?: string) => {
    const newNode: Node = {
      id: generateNodeId(),
      label: label || `n${nodes.length}`,
      x,
      y,
      rank: 0,
      meta: {},
    };
    setNodes(prev => [...prev, newNode]);
    return newNode;
  }, [nodes.length]);

  const updateNode = useCallback((id: string, updates: Partial<Node>) => {
    setNodes(prev =>
      prev.map(node => (node.id === id ? { ...node, ...updates } : node))
    );
  }, []);

  const deleteNode = useCallback((id: string) => {
    setNodes(prev => prev.filter(node => node.id !== id));
    // Also delete connected edges
    setEdges(prev => prev.filter(edge => edge.from !== id && edge.to !== id));
    setSelectedNodeIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const deleteSelectedNodes = useCallback(() => {
    selectedNodeIds.forEach(id => deleteNode(id));
  }, [selectedNodeIds, deleteNode]);

  // Edge operations
  const addEdge = useCallback((from: string, to: string) => {
    // Check if edge already exists
    const exists = edges.some(e => e.from === from && e.to === to);
    if (exists) return null;

    // Prevent self-loops
    if (from === to) return null;

    const newEdge: Edge = {
      id: generateEdgeId(),
      from,
      to,
      type: 'cover',
    };
    setEdges(prev => [...prev, newEdge]);
    return newEdge;
  }, [edges]);

  const deleteEdge = useCallback((id: string) => {
    setEdges(prev => prev.filter(edge => edge.id !== id));
    setSelectedEdgeIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const deleteSelectedEdges = useCallback(() => {
    selectedEdgeIds.forEach(id => deleteEdge(id));
  }, [selectedEdgeIds, deleteEdge]);

  // Selection operations
  const toggleNodeSelection = useCallback((id: string, multiSelect: boolean = false) => {
    setSelectedNodeIds(prev => {
      const next = multiSelect ? new Set(prev) : new Set<string>();
      if (prev.has(id) && multiSelect) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const toggleEdgeSelection = useCallback((id: string, multiSelect: boolean = false) => {
    setSelectedEdgeIds(prev => {
      const next = multiSelect ? new Set(prev) : new Set<string>();
      if (prev.has(id) && multiSelect) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedNodeIds(new Set());
    setSelectedEdgeIds(new Set());
  }, []);

  // Bulk operations
  const deleteSelected = useCallback(() => {
    deleteSelectedNodes();
    deleteSelectedEdges();
  }, [deleteSelectedNodes, deleteSelectedEdges]);

  const loadLattice = useCallback((lattice: LatticeData) => {
    setNodes(lattice.nodes);
    setEdges(lattice.edges);
    clearSelection();
  }, [clearSelection]);

  const getLatticeData = useCallback((): LatticeData => {
    return {
      nodes,
      edges,
      properties: {},
    };
  }, [nodes, edges]);

  const clear = useCallback(() => {
    setNodes([]);
    setEdges([]);
    clearSelection();
  }, [clearSelection]);

  return {
    // State
    nodes,
    edges,
    selectedNodeIds,
    selectedEdgeIds,
    currentTool,

    // Node operations
    addNode,
    updateNode,
    deleteNode,
    deleteSelectedNodes,

    // Edge operations
    addEdge,
    deleteEdge,
    deleteSelectedEdges,

    // Selection
    toggleNodeSelection,
    toggleEdgeSelection,
    clearSelection,
    deleteSelected,

    // Tools
    setCurrentTool,

    // Bulk operations
    loadLattice,
    getLatticeData,
    clear,
  };
};
