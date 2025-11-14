/**
 * Main Canvas component for rendering and interacting with the lattice
 */

import { useRef, useState, MouseEvent as ReactMouseEvent, WheelEvent as ReactWheelEvent } from 'react';
import type { Node, Edge, Tool } from '../types';
import { usePanZoom } from '../hooks/usePanZoom';
import { ContextMenu } from './ContextMenu';

interface CanvasProps {
  nodes: Node[];
  edges: Edge[];
  selectedNodeIds: Set<string>;
  selectedEdgeIds: Set<string>;
  currentTool: Tool;
  onAddNode: (x: number, y: number) => void;
  onUpdateNode: (id: string, updates: Partial<Node>) => void;
  onAddEdge: (from: string, to: string) => void;
  onToggleNodeSelection: (id: string, multiSelect: boolean) => void;
  onToggleEdgeSelection: (id: string, multiSelect: boolean) => void;
  onClearSelection: () => void;
  onDeleteNode: (id: string) => void;
  onSelectNodesAtLevel: (nodeId: string) => void;
  onSelectNeighbors: (nodeId: string) => void;
  onInvertSelection: () => void;
  onSetMultipleNodesSelection: (nodeIds: Set<string>) => void;
}

export const Canvas = ({
  nodes,
  edges,
  selectedNodeIds,
  selectedEdgeIds,
  currentTool,
  onAddNode,
  onUpdateNode,
  onAddEdge,
  onToggleNodeSelection,
  onToggleEdgeSelection,
  onClearSelection,
  onDeleteNode,
  onSelectNodesAtLevel,
  onSelectNeighbors,
  onInvertSelection,
  onSetMultipleNodesSelection,
}: CanvasProps) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const { transform, isPanning, startPan, pan, endPan, zoom, screenToCanvas } = usePanZoom();

  const [draggingNode, setDraggingNode] = useState<string | null>(null);
  const [edgeStart, setEdgeStart] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; nodeId: string } | null>(null);
  const [marqueeStart, setMarqueeStart] = useState<{ x: number; y: number } | null>(null);
  const [marqueeEnd, setMarqueeEnd] = useState<{ x: number; y: number } | null>(null);

  // Handle canvas click
  const handleCanvasClick = (e: ReactMouseEvent<SVGSVGElement>) => {
    if (e.target !== svgRef.current && e.target !== e.currentTarget) return;

    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;

    const canvasPoint = screenToCanvas(e.clientX - rect.left, e.clientY - rect.top);

    if (currentTool === 'addNode') {
      onAddNode(canvasPoint.x, canvasPoint.y);
    } else if (currentTool === 'select' && !marqueeStart) {
      onClearSelection();
    }
  };

  // Handle mouse down on canvas for panning or marquee selection
  const handleCanvasMouseDown = (e: ReactMouseEvent<SVGSVGElement>) => {
    if (e.target !== svgRef.current && e.target !== e.currentTarget) return;

    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;

    if (currentTool === 'pan' || e.button === 1) {
      startPan(e);
    } else if (currentTool === 'select' && !e.shiftKey) {
      // Start marquee selection
      const canvasPoint = screenToCanvas(e.clientX - rect.left, e.clientY - rect.top);
      setMarqueeStart(canvasPoint);
      setMarqueeEnd(canvasPoint);
    }
  };

  // Handle mouse move
  const handleMouseMove = (e: ReactMouseEvent<SVGSVGElement>) => {
    if (isPanning) {
      pan(e);
      return;
    }

    if (draggingNode) {
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect) return;

      const canvasPoint = screenToCanvas(e.clientX - rect.left, e.clientY - rect.top);
      onUpdateNode(draggingNode, { x: canvasPoint.x, y: canvasPoint.y });
      return;
    }

    // Update marquee selection
    if (marqueeStart) {
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect) return;

      const canvasPoint = screenToCanvas(e.clientX - rect.left, e.clientY - rect.top);
      setMarqueeEnd(canvasPoint);
    }
  };

  // Handle mouse up
  const handleMouseUp = () => {
    endPan();
    setDraggingNode(null);

    // Finalize marquee selection
    if (marqueeStart && marqueeEnd) {
      const minX = Math.min(marqueeStart.x, marqueeEnd.x);
      const maxX = Math.max(marqueeStart.x, marqueeEnd.x);
      const minY = Math.min(marqueeStart.y, marqueeEnd.y);
      const maxY = Math.max(marqueeStart.y, marqueeEnd.y);

      const selectedNodes = nodes.filter(node =>
        node.x >= minX && node.x <= maxX && node.y >= minY && node.y <= maxY
      );

      onSetMultipleNodesSelection(new Set(selectedNodes.map(n => n.id)));

      setMarqueeStart(null);
      setMarqueeEnd(null);
    }
  };

  // Handle node mouse down
  const handleNodeMouseDown = (e: ReactMouseEvent, nodeId: string) => {
    e.stopPropagation();

    if (currentTool === 'select') {
      setDraggingNode(nodeId);
      onToggleNodeSelection(nodeId, e.shiftKey);
    } else if (currentTool === 'addEdge') {
      if (!edgeStart) {
        setEdgeStart(nodeId);
      } else {
        onAddEdge(edgeStart, nodeId);
        setEdgeStart(null);
      }
    }
  };

  // Handle node double-click for renaming
  const handleNodeDoubleClick = (e: ReactMouseEvent, nodeId: string) => {
    e.stopPropagation();
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      const newLabel = prompt('Enter new label:', node.label);
      if (newLabel !== null && newLabel.trim() !== '') {
        onUpdateNode(nodeId, { label: newLabel.trim() });
      }
    }
  };

  // Handle node right-click for context menu
  const handleNodeContextMenu = (e: ReactMouseEvent, nodeId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ x: e.clientX, y: e.clientY, nodeId });
  };

  // Handle context menu actions
  const handleRenameFromMenu = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      const newLabel = prompt('Enter new label:', node.label);
      if (newLabel !== null && newLabel.trim() !== '') {
        onUpdateNode(nodeId, { label: newLabel.trim() });
      }
    }
  };

  const handleSetBottom = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);

    // Remove bottom designation from all other nodes
    nodes.forEach(n => {
      if (n.id !== nodeId && n.isBottom) {
        onUpdateNode(n.id, { isBottom: false });
      }
    });

    // Toggle bottom for this node and rename to "0" if setting it
    if (!node?.isBottom) {
      // Setting as bottom - rename to "0"
      onUpdateNode(nodeId, { isBottom: true, label: '0' });
    } else {
      // Unsetting bottom
      onUpdateNode(nodeId, { isBottom: false });
    }
  };

  const handleSetTop = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);

    // Remove top designation from all other nodes
    nodes.forEach(n => {
      if (n.id !== nodeId && n.isTop) {
        onUpdateNode(n.id, { isTop: false });
      }
    });

    // Toggle top for this node and rename to "1" if setting it
    if (!node?.isTop) {
      // Setting as top - rename to "1"
      onUpdateNode(nodeId, { isTop: true, label: '1' });
    } else {
      // Unsetting top
      onUpdateNode(nodeId, { isTop: false });
    }
  };

  // Handle edge click
  const handleEdgeClick = (e: ReactMouseEvent, edgeId: string) => {
    e.stopPropagation();
    if (currentTool === 'select') {
      onToggleEdgeSelection(edgeId, e.shiftKey);
    }
  };

  // Handle wheel for zoom
  const handleWheel = (e: ReactWheelEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    zoom(e, e.clientX - rect.left, e.clientY - rect.top);
  };

  return (
    <>
    <svg
      ref={svgRef}
      className="canvas"
      style={{
        width: '100%',
        height: '100%',
        cursor: currentTool === 'pan' || isPanning ? 'grab' : 'default',
        background: '#fafafa',
      }}
      onMouseDown={handleCanvasMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onClick={handleCanvasClick}
      onWheel={handleWheel}
    >
      <g transform={`translate(${transform.x}, ${transform.y}) scale(${transform.scale})`}>
        {/* Render edges */}
        {edges.map(edge => {
          const fromNode = nodes.find(n => n.id === edge.from);
          const toNode = nodes.find(n => n.id === edge.to);
          if (!fromNode || !toNode) return null;

          const isSelected = selectedEdgeIds.has(edge.id);

          return (
            <line
              key={edge.id}
              x1={fromNode.x}
              y1={fromNode.y}
              x2={toNode.x}
              y2={toNode.y}
              stroke={isSelected ? '#2563eb' : '#64748b'}
              strokeWidth={isSelected ? 3 : 2}
              markerEnd="url(#arrowhead)"
              onClick={(e) => handleEdgeClick(e, edge.id)}
              style={{ cursor: 'pointer' }}
            />
          );
        })}

        {/* Render nodes */}
        {nodes.map(node => {
          const isSelected = selectedNodeIds.has(node.id);
          let fillColor = '#ffffff';
          let strokeColor = '#64748b';

          // Color based on bottom/top designation
          if (node.isBottom) {
            fillColor = isSelected ? '#3b82f6' : '#dbeafe';
            strokeColor = '#3b82f6';
          } else if (node.isTop) {
            fillColor = isSelected ? '#3b82f6' : '#fef3c7';
            strokeColor = '#f59e0b';
          } else if (isSelected) {
            fillColor = '#3b82f6';
            strokeColor = '#2563eb';
          }

          return (
            <g
              key={node.id}
              transform={`translate(${node.x}, ${node.y})`}
              onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
              onDoubleClick={(e) => handleNodeDoubleClick(e, node.id)}
              onContextMenu={(e) => handleNodeContextMenu(e, node.id)}
              style={{ cursor: currentTool === 'select' ? 'move' : 'pointer' }}
            >
              <circle
                r={20}
                fill={fillColor}
                stroke={strokeColor}
                strokeWidth={isSelected ? 3 : 2}
              />
              <text
                textAnchor="middle"
                dy="0.3em"
                fontSize="14"
                fill={isSelected ? '#ffffff' : '#1e293b'}
                pointerEvents="none"
              >
                {node.label}
              </text>
            </g>
          );
        })}

        {/* Edge creation preview */}
        {edgeStart && (
          <circle
            cx={nodes.find(n => n.id === edgeStart)?.x || 0}
            cy={nodes.find(n => n.id === edgeStart)?.y || 0}
            r={24}
            fill="none"
            stroke="#10b981"
            strokeWidth={2}
            strokeDasharray="4"
          />
        )}

        {/* Marquee selection rectangle */}
        {marqueeStart && marqueeEnd && (
          <rect
            x={Math.min(marqueeStart.x, marqueeEnd.x)}
            y={Math.min(marqueeStart.y, marqueeEnd.y)}
            width={Math.abs(marqueeEnd.x - marqueeStart.x)}
            height={Math.abs(marqueeEnd.y - marqueeStart.y)}
            fill="rgba(59, 130, 246, 0.1)"
            stroke="#3b82f6"
            strokeWidth={2}
            strokeDasharray="5,5"
          />
        )}
      </g>

      {/* Arrow marker for directed edges */}
      <defs>
        <marker
          id="arrowhead"
          markerWidth="10"
          markerHeight="10"
          refX="9"
          refY="3"
          orient="auto"
        >
          <polygon points="0 0, 10 3, 0 6" fill="#64748b" />
        </marker>
      </defs>
    </svg>

    {/* Context Menu */}
    {contextMenu && (
      <ContextMenu
        x={contextMenu.x}
        y={contextMenu.y}
        nodeId={contextMenu.nodeId}
        nodeLabel={nodes.find(n => n.id === contextMenu.nodeId)?.label || ''}
        isBottom={nodes.find(n => n.id === contextMenu.nodeId)?.isBottom}
        isTop={nodes.find(n => n.id === contextMenu.nodeId)?.isTop}
        onRename={handleRenameFromMenu}
        onSetBottom={handleSetBottom}
        onSetTop={handleSetTop}
        onDelete={onDeleteNode}
        onSelectAtLevel={onSelectNodesAtLevel}
        onSelectNeighbors={onSelectNeighbors}
        onInvertSelection={onInvertSelection}
        onClose={() => setContextMenu(null)}
      />
    )}
    </>
  );
};
