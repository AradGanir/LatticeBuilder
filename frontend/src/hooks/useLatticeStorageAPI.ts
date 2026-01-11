/**
 * Hook for managing lattice storage via API
 * Replaces IndexedDB/FileSystem with backend API
 */

import { useState, useCallback, useEffect } from 'react';
import type { SavedLattice, SaveLatticeData, Folder, SortField, SortDirection } from '../types/storage';
import * as API from '../utils/apiStorage';
import { generateThumbnail, svgToDataURL } from '../utils/thumbnail';
import { generateSageCode } from '../utils/sageExport';

export function useLatticeStorageAPI() {
  const [lattices, setLattices] = useState<SavedLattice[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Load all lattices from API
   */
  const loadLattices = useCallback(async (
    sortBy: SortField = 'dateModified',
    sortDirection: SortDirection = 'desc'
  ) => {
    setIsLoading(true);
    try {
      const allLattices = await API.getLattices();

      // Sort the lattices
      const sorted = [...allLattices].sort((a, b) => {
        const aVal = a[sortBy];
        const bVal = b[sortBy];

        if (typeof aVal === 'string' && typeof bVal === 'string') {
          return sortDirection === 'asc'
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        }

        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
        }

        return 0;
      });

      setLattices(sorted);
    } catch (error) {
      console.error('Error loading lattices:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Load all folders from API
   */
  const loadFolders = useCallback(async () => {
    setIsLoading(true);
    try {
      const allFolders = await API.getFolders();
      setFolders(allFolders);
    } catch (error) {
      console.error('Error loading folders:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Save a new lattice or update existing
   */
  const saveLattice = useCallback(async (data: SaveLatticeData, existingId?: string) => {
    setIsLoading(true);
    try {
      // Generate thumbnail and Sage export
      const thumbnailSvg = generateThumbnail(data.latticeData.nodes, data.latticeData.edges);
      const thumbnail = await svgToDataURL(thumbnailSvg);
      const sageExport = generateSageCode(data.latticeData);

      const latticeToSave = {
        ...data,
        sageExport,
        thumbnail,
        id: existingId,
      };

      const saved = await API.saveLattice(latticeToSave);

      // Update local state
      if (existingId) {
        setLattices((prev) => prev.map((l) => (l.id === saved.id ? saved : l)));
      } else {
        setLattices((prev) => [...prev, saved]);
      }

      return saved;
    } catch (error) {
      console.error('Error saving lattice:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Update lattice metadata
   */
  const updateLatticeMetadata = useCallback(async (
    id: string,
    updates: Partial<Omit<SavedLattice, 'id' | 'latticeData' | 'sageExport' | 'thumbnail'>>
  ): Promise<void> => {
    setIsLoading(true);
    try {
      await API.updateLattice(id, updates);
      // Reload to get updated data
      await loadLattices();
    } catch (error) {
      console.error('Error updating lattice:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [loadLattices]);

  /**
   * Delete a lattice
   */
  const deleteLattice = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      await API.deleteLattice(id);
      setLattices((prev) => prev.filter((l) => l.id !== id));
    } catch (error) {
      console.error('Error deleting lattice:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Get a specific lattice by ID
   */
  const getSavedLattice = useCallback(async (id: string): Promise<SavedLattice | null> => {
    try {
      return await API.getLattice(id);
    } catch (error) {
      console.error('Error getting lattice:', error);
      return null;
    }
  }, []);

  /**
   * Save a folder
   */
  const saveFolder = useCallback(async (folder: Folder) => {
    setIsLoading(true);
    try {
      // Check if folder exists
      const existing = folders.find((f) => f.id === folder.id);

      if (existing) {
        // Update
        const updated = await API.updateFolder(folder.id, folder);
        setFolders((prev) => prev.map((f) => (f.id === folder.id ? updated : f)));
        return updated;
      } else {
        // Create
        const created = await API.createFolder(folder);
        setFolders((prev) => [...prev, created]);
        return created;
      }
    } catch (error) {
      console.error('Error saving folder:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [folders]);

  /**
   * Delete a folder
   */
  const deleteFolder = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      await API.deleteFolder(id);
      setFolders((prev) => prev.filter((f) => f.id !== id));

      // Reload lattices to reflect folder changes
      await loadLattices();
    } catch (error) {
      console.error('Error deleting folder:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [loadLattices]);

  /**
   * Get lattices in a specific folder
   */
  const getLatticesByFolder = useCallback((folderId: string) => {
    return lattices.filter((l) => l.folderId === folderId);
  }, [lattices]);

  // Load initial data
  useEffect(() => {
    loadLattices();
    loadFolders();
  }, [loadLattices, loadFolders]);

  return {
    // State
    lattices,
    folders,
    isLoading,

    // Lattice operations
    loadLattices,
    saveLattice,
    deleteLattice,
    getSavedLattice,
    updateLatticeMetadata,
    getLatticesByFolder,

    // Folder operations
    loadFolders,
    saveFolder,
    deleteFolder,

    // File system properties (not supported in API version, but kept for compatibility)
    fileSystemEnabled: false,
    isFileSystemSupported: false,
    enableFileSystemStorage: async () => {
      console.warn('File system mode not available with API storage');
      return false;
    },
    disableFileSystemStorage: () => {
      console.warn('File system mode not available with API storage');
    },
  };
}
