/**
 * Custom hook for managing canvas state (nodes, edges, selections)
 */

import { useState, useCallback, useRef } from 'react';
import type { Node, Edge, LatticeData, Tool } from '../types';
import { generateNodeId, generateEdgeId } from '../utils/idGenerator';

interface HistoryState {
  nodes: Node[];
  edges: Edge[];
}

export const useCanvasState = () => {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [selectedNodeIds, setSelectedNodeIds] = useState<Set<string>>(new Set());
  const [selectedEdgeIds, setSelectedEdgeIds] = useState<Set<string>>(new Set());
  const [currentTool, setCurrentTool] = useState<Tool>('select');

  // Undo/Redo state
  const [history, setHistory] = useState<HistoryState[]>([{ nodes: [], edges: [] }]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const isUndoRedoAction = useRef(false);

  // Save current state to history
  const saveToHistory = useCallback((newNodes: Node[], newEdges: Edge[]) => {
    if (isUndoRedoAction.current) {
      isUndoRedoAction.current = false;
      return;
    }

    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push({ nodes: newNodes, edges: newEdges });
      // Limit history to 50 states
      if (newHistory.length > 50) {
        newHistory.shift();
        return newHistory;
      }
      return newHistory;
    });
    setHistoryIndex(prev => Math.min(prev + 1, 49));
  }, [historyIndex]);

  // Undo/Redo functions
  const undo = useCallback(() => {
    if (historyIndex > 0) {
      isUndoRedoAction.current = true;
      const prevState = history[historyIndex - 1];
      setNodes(prevState.nodes);
      setEdges(prevState.edges);
      setHistoryIndex(historyIndex - 1);
      clearSelection();
    }
  }, [historyIndex, history]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      isUndoRedoAction.current = true;
      const nextState = history[historyIndex + 1];
      setNodes(nextState.nodes);
      setEdges(nextState.edges);
      setHistoryIndex(historyIndex + 1);
      clearSelection();
    }
  }, [historyIndex, history]);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  // Copy/Paste state
  const [clipboard, setClipboard] = useState<{ nodes: Node[], edges: Edge[] } | null>(null);

  const copySelected = useCallback(() => {
    if (selectedNodeIds.size === 0) return;

    const selectedNodes = nodes.filter(n => selectedNodeIds.has(n.id));
    const selectedEdges = edges.filter(e =>
      selectedNodeIds.has(e.from) && selectedNodeIds.has(e.to)
    );

    setClipboard({ nodes: selectedNodes, edges: selectedEdges });
  }, [nodes, edges, selectedNodeIds]);

  const paste = useCallback(() => {
    if (!clipboard || clipboard.nodes.length === 0) return;

    const idMap = new Map<string, string>();
    const newNodes: Node[] = [];

    // Create new nodes with offset position
    clipboard.nodes.forEach(node => {
      const newId = generateNodeId();
      idMap.set(node.id, newId);

      newNodes.push({
        ...node,
        id: newId,
        x: node.x + 50, // Offset to make paste visible
        y: node.y + 50,
      });
    });

    // Create new edges with remapped IDs
    const newEdges: Edge[] = clipboard.edges.map(edge => ({
      id: generateEdgeId(),
      from: idMap.get(edge.from)!,
      to: idMap.get(edge.to)!,
      type: edge.type,
    }));

    const updatedNodes = [...nodes, ...newNodes];
    const updatedEdges = [...edges, ...newEdges];

    setNodes(updatedNodes);
    setEdges(updatedEdges);
    saveToHistory(updatedNodes, updatedEdges);

    // Select the pasted nodes
    setSelectedNodeIds(new Set(newNodes.map(n => n.id)));
    setSelectedEdgeIds(new Set());
  }, [clipboard, nodes, edges, saveToHistory]);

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
    const updatedNodes = [...nodes, newNode];
    setNodes(updatedNodes);
    saveToHistory(updatedNodes, edges);
    return newNode;
  }, [nodes, edges, saveToHistory]);

  const updateNode = useCallback((id: string, updates: Partial<Node>) => {
    const updatedNodes = nodes.map(node => (node.id === id ? { ...node, ...updates } : node));
    setNodes(updatedNodes);
    saveToHistory(updatedNodes, edges);
  }, [nodes, edges, saveToHistory]);

  const deleteNode = useCallback((id: string) => {
    const updatedNodes = nodes.filter(node => node.id !== id);
    const updatedEdges = edges.filter(edge => edge.from !== id && edge.to !== id);
    setNodes(updatedNodes);
    setEdges(updatedEdges);
    saveToHistory(updatedNodes, updatedEdges);
    setSelectedNodeIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, [nodes, edges, saveToHistory]);

  const deleteSelectedNodes = useCallback(() => {
    if (selectedNodeIds.size === 0) return;

    const updatedNodes = nodes.filter(node => !selectedNodeIds.has(node.id));
    const updatedEdges = edges.filter(edge =>
      !selectedNodeIds.has(edge.from) && !selectedNodeIds.has(edge.to)
    );

    setNodes(updatedNodes);
    setEdges(updatedEdges);
    saveToHistory(updatedNodes, updatedEdges);
    setSelectedNodeIds(new Set());
  }, [selectedNodeIds, nodes, edges, saveToHistory]);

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
    const updatedEdges = [...edges, newEdge];
    setEdges(updatedEdges);
    saveToHistory(nodes, updatedEdges);
    return newEdge;
  }, [edges, nodes, saveToHistory]);

  const deleteEdge = useCallback((id: string) => {
    const updatedEdges = edges.filter(edge => edge.id !== id);
    setEdges(updatedEdges);
    saveToHistory(nodes, updatedEdges);
    setSelectedEdgeIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, [edges, nodes, saveToHistory]);

  const updateEdge = useCallback((id: string, from: string, to: string) => {
    const updatedEdges = edges.map(edge =>
      edge.id === id ? { ...edge, from, to } : edge
    );
    setEdges(updatedEdges);
    saveToHistory(nodes, updatedEdges);
  }, [edges, nodes, saveToHistory]);

  const deleteSelectedEdges = useCallback(() => {
    if (selectedEdgeIds.size === 0) return;

    const updatedEdges = edges.filter(edge => !selectedEdgeIds.has(edge.id));
    setEdges(updatedEdges);
    saveToHistory(nodes, updatedEdges);
    setSelectedEdgeIds(new Set());
  }, [selectedEdgeIds, edges, nodes, saveToHistory]);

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

  const selectAll = useCallback(() => {
    setSelectedNodeIds(new Set(nodes.map(n => n.id)));
    setSelectedEdgeIds(new Set(edges.map(e => e.id)));
  }, [nodes, edges]);

  const invertSelection = useCallback(() => {
    const allNodeIds = new Set(nodes.map(n => n.id));
    const allEdgeIds = new Set(edges.map(e => e.id));

    const newSelectedNodes = new Set<string>();
    const newSelectedEdges = new Set<string>();

    allNodeIds.forEach(id => {
      if (!selectedNodeIds.has(id)) {
        newSelectedNodes.add(id);
      }
    });

    allEdgeIds.forEach(id => {
      if (!selectedEdgeIds.has(id)) {
        newSelectedEdges.add(id);
      }
    });

    setSelectedNodeIds(newSelectedNodes);
    setSelectedEdgeIds(newSelectedEdges);
  }, [nodes, edges, selectedNodeIds, selectedEdgeIds]);

  const selectNodesAtLevel = useCallback((referenceNodeId: string) => {
    const referenceNode = nodes.find(n => n.id === referenceNodeId);
    if (!referenceNode) return;

    const nodesAtLevel = nodes.filter(n => Math.abs(n.y - referenceNode.y) < 10);
    const newSelection = new Set(nodesAtLevel.map(n => n.id));
    setSelectedNodeIds(newSelection);
  }, [nodes]);

  const selectNeighbors = useCallback((nodeId: string) => {
    const neighbors = new Set<string>();
    neighbors.add(nodeId);

    edges.forEach(edge => {
      if (edge.from === nodeId) neighbors.add(edge.to);
      if (edge.to === nodeId) neighbors.add(edge.from);
    });

    setSelectedNodeIds(neighbors);
  }, [edges]);

  const setMultipleNodesSelection = useCallback((nodeIds: Set<string>) => {
    setSelectedNodeIds(nodeIds);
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
    updateEdge,

    // Selection
    toggleNodeSelection,
    toggleEdgeSelection,
    clearSelection,
    selectAll,
    invertSelection,
    selectNodesAtLevel,
    selectNeighbors,
    setMultipleNodesSelection,
    deleteSelected,

    // Undo/Redo
    undo,
    redo,
    canUndo,
    canRedo,

    // Copy/Paste
    copySelected,
    paste,

    // Tools
    setCurrentTool,

    // Bulk operations
    loadLattice,
    getLatticeData,
    clear,
  };
};
