/**
 * Core data types for LatticeBuilder
 */

export interface Node {
  id: string;
  label: string;
  x: number;
  y: number;
  rank: number;
  isBottom?: boolean;  // Designated as bottom element (0)
  isTop?: boolean;     // Designated as top element (1)
  meta: Record<string, unknown>;
}

export interface Edge {
  id: string;
  from: string;
  to: string;
  type: 'cover' | 'relation';
}

export interface LatticeData {
  nodes: Node[];
  edges: Edge[];
  properties: {
    is_lattice?: boolean | null;
    lastChecked?: string;
    [key: string]: unknown;
  };
}

export type Tool = 'select' | 'addNode' | 'addEdge' | 'delete' | 'pan';

export interface Point {
  x: number;
  y: number;
}

export interface Transform {
  x: number;
  y: number;
  scale: number;
}

export interface SageExecuteRequest {
  code: string;
  context?: LatticeData;
  mode: 'query' | 'mutate';
}

export interface SageExecuteResponse {
  success: boolean;
  output_json?: unknown;
  logs: string;
  new_lattice_json?: LatticeData;
}
