/**
 * API-based storage for lattices and folders
 * Replaces IndexedDB with backend API calls
 */

import type { Folder, SavedLattice, SaveLatticeData } from '../types/storage';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// ============================================================================
// FOLDER API
// ============================================================================

export async function getFolders(): Promise<Folder[]> {
  const response = await fetch(`${API_BASE_URL}/api/folders`);
  if (!response.ok) {
    throw new Error('Failed to fetch folders');
  }
  return response.json();
}

export async function createFolder(folder: Omit<Folder, 'id' | 'dateCreated'>): Promise<Folder> {
  const response = await fetch(`${API_BASE_URL}/api/folders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(folder),
  });
  if (!response.ok) {
    throw new Error('Failed to create folder');
  }
  return response.json();
}

export async function updateFolder(id: string, updates: Partial<Folder>): Promise<Folder> {
  const response = await fetch(`${API_BASE_URL}/api/folders/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!response.ok) {
    throw new Error('Failed to update folder');
  }
  return response.json();
}

export async function deleteFolder(id: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/folders/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete folder');
  }
}

// ============================================================================
// LATTICE API
// ============================================================================

export async function getLattices(): Promise<SavedLattice[]> {
  const response = await fetch(`${API_BASE_URL}/api/storage/lattices`);
  if (!response.ok) {
    throw new Error('Failed to fetch lattices');
  }
  return response.json();
}

export async function getLattice(id: string): Promise<SavedLattice> {
  const response = await fetch(`${API_BASE_URL}/api/storage/lattices/${id}`);
  if (!response.ok) {
    throw new Error('Failed to fetch lattice');
  }
  return response.json();
}

export async function saveLattice(lattice: SaveLatticeData & { id?: string }): Promise<SavedLattice> {
  // If lattice has an ID, update it; otherwise create new
  if (lattice.id) {
    return updateLattice(lattice.id, lattice);
  }

  const response = await fetch(`${API_BASE_URL}/api/storage/lattices`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(lattice),
  });
  if (!response.ok) {
    throw new Error('Failed to save lattice');
  }
  return response.json();
}

export async function updateLattice(id: string, updates: Partial<SavedLattice>): Promise<SavedLattice> {
  const response = await fetch(`${API_BASE_URL}/api/storage/lattices/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!response.ok) {
    throw new Error('Failed to update lattice');
  }
  return response.json();
}

export async function deleteLattice(id: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/storage/lattices/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Failed to delete lattice');
  }
}
