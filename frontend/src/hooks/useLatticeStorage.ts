/**
 * Hook for managing lattice storage
 */

import { useState, useCallback, useEffect } from 'react';
import type { SavedLattice, SaveLatticeData, Folder, SortField, SortDirection } from '../types/storage';
import {
  saveLattice as saveToIndexedDB,
  getAllLattices,
  getLattice,
  deleteLattice as deleteFromIndexedDB,
  updateLatticeMetadata as updateMetadata,
  saveFolder as saveFolderToDB,
  getAllFolders,
  deleteFolder as deleteFolderFromDB,
} from '../utils/indexedDB';
import {
  getStoredDirectoryHandle,
  requestDirectoryAccess,
  saveLatticeToFile,
  loadLatticesFromFiles,
  deleteLatticeFile,
  saveFoldersToFile,
  loadFoldersFromFile,
  isFileSystemAccessSupported,
} from '../utils/fileSystemStorage';
import { generateThumbnail, svgToDataURL } from '../utils/thumbnail';
import { generateSageCode } from '../utils/sageExport';

export function useLatticeStorage() {
  const [lattices, setLattices] = useState<SavedLattice[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [directoryHandle, setDirectoryHandle] = useState<FileSystemDirectoryHandle | null>(null);
  const [fileSystemEnabled, setFileSystemEnabled] = useState(false);

  // Check for stored directory handle on mount
  useEffect(() => {
    const initFileSystem = async () => {
      if (isFileSystemAccessSupported()) {
        const handle = await getStoredDirectoryHandle();
        if (handle) {
          setDirectoryHandle(handle);
          setFileSystemEnabled(true);
          // Load from file system
          try {
            setIsLoading(true);
            const [fileLattices, fileFolders] = await Promise.all([
              loadLatticesFromFiles(handle),
              loadFoldersFromFile(handle),
            ]);
            setLattices(fileLattices);
            setFolders(fileFolders);
          } catch (error) {
            console.error('Error loading from file system:', error);
          } finally {
            setIsLoading(false);
          }
        }
      }
    };
    initFileSystem();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Load data from file system
   */
  const loadFromFileSystem = useCallback(async (handle: FileSystemDirectoryHandle) => {
    try {
      setIsLoading(true);
      const [fileLattices, fileFolders] = await Promise.all([
        loadLatticesFromFiles(handle),
        loadFoldersFromFile(handle),
      ]);

      setLattices(fileLattices);
      setFolders(fileFolders);
    } catch (error) {
      console.error('Error loading from file system:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Load all lattices from storage
   */
  const loadLattices = useCallback(async (
    sortBy: SortField = 'dateModified',
    sortDirection: SortDirection = 'desc'
  ) => {
    setIsLoading(true);
    try {
      if (fileSystemEnabled && directoryHandle) {
        // Load from file system
        const fileLattices = await loadLatticesFromFiles(directoryHandle);

        // Sort the lattices
        const sorted = [...fileLattices].sort((a, b) => {
          const aValue = a[sortBy];
          const bValue = b[sortBy];
          const comparison = aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
          return sortDirection === 'asc' ? comparison : -comparison;
        });

        setLattices(sorted);
      } else {
        // Fall back to IndexedDB
        const allLattices = await getAllLattices(sortBy, sortDirection);
        setLattices(allLattices);
      }
    } catch (error) {
      console.error('Error loading lattices:', error);
      alert('Failed to load lattices from storage');
    } finally {
      setIsLoading(false);
    }
  }, [fileSystemEnabled, directoryHandle]);

  /**
   * Save a new lattice or update existing one
   */
  const saveLattice = useCallback(async (
    data: SaveLatticeData,
    existingId?: string
  ): Promise<string> => {
    try {
      // Generate thumbnail
      const thumbnailSvg = generateThumbnail(data.latticeData.nodes, data.latticeData.edges);
      const thumbnail = svgToDataURL(thumbnailSvg);

      // Generate Sage export
      const sageExport = generateSageCode(data.latticeData);

      // Create saved lattice object
      const lattice: SavedLattice = {
        id: existingId || crypto.randomUUID(),
        name: data.name,
        description: data.description,
        tags: data.tags,
        folderId: data.folderId,
        dateCreated: data.dateCreated,
        dateModified: data.dateModified,
        latticeData: data.latticeData,
        sageExport,
        executionResults: data.executionResults,
        notes: data.notes,
        thumbnail,
      };

      // Save to file system if enabled
      if (fileSystemEnabled && directoryHandle) {
        await saveLatticeToFile(directoryHandle, lattice);
      } else {
        // Fall back to IndexedDB
        await saveToIndexedDB(lattice);
      }

      return lattice.id;
    } catch (error) {
      console.error('Error saving lattice:', error);
      throw new Error('Failed to save lattice');
    }
  }, [fileSystemEnabled, directoryHandle]);

  /**
   * Load a specific lattice by ID
   */
  const loadLattice = useCallback(async (id: string): Promise<SavedLattice | undefined> => {
    try {
      return await getLattice(id);
    } catch (error) {
      console.error('Error loading lattice:', error);
      alert('Failed to load lattice');
      return undefined;
    }
  }, []);

  /**
   * Delete a lattice
   */
  const deleteLattice = useCallback(async (id: string) => {
    try {
      if (fileSystemEnabled && directoryHandle) {
        await deleteLatticeFile(directoryHandle, id);
      } else {
        await deleteFromIndexedDB(id);
      }
      setLattices(prev => prev.filter(l => l.id !== id));
    } catch (error) {
      console.error('Error deleting lattice:', error);
      alert('Failed to delete lattice');
    }
  }, [fileSystemEnabled, directoryHandle]);

  /**
   * Update lattice metadata without loading the entire lattice
   */
  const updateLatticeMetadata = useCallback(async (
    id: string,
    updates: Partial<Omit<SavedLattice, 'id' | 'latticeData' | 'sageExport' | 'thumbnail'>>
  ) => {
    try {
      if (fileSystemEnabled && directoryHandle) {
        // Load the lattice, update it, and save back
        const fileLattices = await loadLatticesFromFiles(directoryHandle);
        const lattice = fileLattices.find(l => l.id === id);
        if (lattice) {
          const updated = { ...lattice, ...updates };
          await saveLatticeToFile(directoryHandle, updated);
          setLattices(prev => prev.map(l => l.id === id ? updated : l));
        }
      } else {
        await updateMetadata(id, updates);
        const allLattices = await getAllLattices();
        setLattices(allLattices);
      }
    } catch (error) {
      console.error('Error updating lattice metadata:', error);
      alert('Failed to update lattice metadata');
    }
  }, [fileSystemEnabled, directoryHandle]);

  /**
   * Load all folders from storage
   */
  const loadFolders = useCallback(async () => {
    try {
      if (fileSystemEnabled && directoryHandle) {
        const fileFolders = await loadFoldersFromFile(directoryHandle);
        setFolders(fileFolders);
      } else {
        const allFolders = await getAllFolders();
        setFolders(allFolders);
      }
    } catch (error) {
      console.error('Error loading folders:', error);
      alert('Failed to load folders from storage');
    }
  }, [fileSystemEnabled, directoryHandle]);

  /**
   * Save a folder (create or update)
   */
  const saveFolder = useCallback(async (folder: Folder) => {
    try {
      if (fileSystemEnabled && directoryHandle) {
        const updatedFolders = [...folders.filter(f => f.id !== folder.id), folder];
        await saveFoldersToFile(directoryHandle, updatedFolders);
        setFolders(updatedFolders);
      } else {
        await saveFolderToDB(folder);
        await loadFolders();
      }
    } catch (error) {
      console.error('Error saving folder:', error);
      alert('Failed to save folder');
    }
  }, [fileSystemEnabled, directoryHandle, folders, loadFolders]);

  /**
   * Delete a folder
   */
  const deleteFolder = useCallback(async (id: string) => {
    try {
      if (fileSystemEnabled && directoryHandle) {
        const updatedFolders = folders.filter(f => f.id !== id);
        await saveFoldersToFile(directoryHandle, updatedFolders);
        setFolders(updatedFolders);
        // Refresh lattices
        const fileLattices = await loadLatticesFromFiles(directoryHandle);
        setLattices(fileLattices);
      } else {
        await deleteFolderFromDB(id);
        setFolders(prev => prev.filter(f => f.id !== id));
        const allLattices = await getAllLattices();
        setLattices(allLattices);
      }
    } catch (error) {
      console.error('Error deleting folder:', error);
      alert('Failed to delete folder');
    }
  }, [fileSystemEnabled, directoryHandle, folders]);

  /**
   * Enable file system storage
   */
  const enableFileSystemStorage = useCallback(async () => {
    const handle = await requestDirectoryAccess();
    if (handle) {
      setDirectoryHandle(handle);
      setFileSystemEnabled(true);
      await loadFromFileSystem(handle);
      alert('File system storage enabled! Your lattices will now be saved as local files.');
    }
  }, [loadFromFileSystem]);

  /**
   * Disable file system storage
   */
  const disableFileSystemStorage = useCallback(() => {
    setDirectoryHandle(null);
    setFileSystemEnabled(false);
    // Reload from IndexedDB
    loadLattices();
    loadFolders();
  }, [loadLattices, loadFolders]);

  return {
    lattices,
    folders,
    isLoading,
    fileSystemEnabled,
    loadLattices,
    loadFolders,
    saveLattice,
    saveFolder,
    loadLattice,
    deleteLattice,
    deleteFolder,
    updateLatticeMetadata,
    enableFileSystemStorage,
    disableFileSystemStorage,
    isFileSystemSupported: isFileSystemAccessSupported(),
  };
}
