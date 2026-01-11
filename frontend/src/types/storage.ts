/**
 * Type definitions for lattice storage system
 */

import type { LatticeData } from '../types';

// Re-export for convenience
export type { LatticeData };

export interface Folder {
  id: string;                    // Unique identifier (UUID)
  name: string;                  // Folder name
  color?: string;                // Optional color (hex code)
  icon?: string;                 // Optional icon (emoji or icon name)
  dateCreated: number;           // When created
}

export const UNCATEGORIZED_FOLDER_ID = '__uncategorized__';

export interface SavedLattice {
  id: string;                    // Unique identifier (UUID)
  name: string;                  // User-provided name
  description: string;           // User description
  tags: string[];                // Manageable tags
  folderId: string;              // Folder ID (or UNCATEGORIZED_FOLDER_ID)
  dateCreated: number;           // Timestamp when first saved (user-editable)
  dateModified: number;          // Timestamp last modified (user-editable)

  // Lattice structure
  latticeData: LatticeData;
  sageExport: string;           // Sage code representation

  // Optional research data
  executionResults?: string;    // Sage execution output
  notes: string;                // User research notes

  // Visual
  thumbnail?: string;           // Base64-encoded SVG snapshot
}

export interface SaveLatticeData {
  name: string;
  description: string;
  tags: string[];
  folderId: string;
  dateCreated: number;
  dateModified: number;
  latticeData: LatticeData;
  executionResults?: string;
  notes: string;
}

export type SortField = 'dateCreated' | 'dateModified' | 'name';
export type SortDirection = 'asc' | 'desc';
