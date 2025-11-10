/**
 * API service layer for communicating with the backend
 */

import type { LatticeData, SageExecuteRequest, SageExecuteResponse } from '../types';

const API_BASE_URL = 'http://localhost:8000';

class ApiService {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  async executeSageCode(request: SageExecuteRequest): Promise<SageExecuteResponse> {
    const response = await fetch(`${this.baseUrl}/api/sage/execute`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        code: request.code,
        context: request.context,
        mode: request.mode,
      }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    return response.json();
  }

  async saveLattice(lattice: LatticeData): Promise<{ id: string; message: string }> {
    // Convert 'from' to 'from_node' for backend compatibility
    const backendLattice = {
      ...lattice,
      edges: lattice.edges.map(edge => ({
        id: edge.id,
        from_node: edge.from,
        to: edge.to,
        type: edge.type
      }))
    };

    const response = await fetch(`${this.baseUrl}/api/lattice`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(backendLattice),
    });

    if (!response.ok) {
      throw new Error(`Failed to save lattice: ${response.statusText}`);
    }

    return response.json();
  }

  async loadLattice(id: string): Promise<LatticeData> {
    const response = await fetch(`${this.baseUrl}/api/lattice/${id}`);

    if (!response.ok) {
      throw new Error(`Failed to load lattice: ${response.statusText}`);
    }

    const data = await response.json();

    // Convert 'from_node' back to 'from' for frontend
    return {
      ...data,
      edges: data.edges.map((edge: { id: string; from_node: string; to: string; type: string }) => ({
        id: edge.id,
        from: edge.from_node,
        to: edge.to,
        type: edge.type
      }))
    };
  }

  async listLattices(): Promise<{ lattices: Array<{ id: string; node_count: number; edge_count: number }> }> {
    const response = await fetch(`${this.baseUrl}/api/lattices`);

    if (!response.ok) {
      throw new Error(`Failed to list lattices: ${response.statusText}`);
    }

    return response.json();
  }

  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    const response = await fetch(`${this.baseUrl}/health`);

    if (!response.ok) {
      throw new Error('Backend is not responding');
    }

    return response.json();
  }
}

export const api = new ApiService();
export default api;
