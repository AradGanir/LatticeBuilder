/**
 * IndexedDB utilities for lattice storage
 */

import type { SavedLattice, Folder, SortField, SortDirection } from '../types/storage';

const DB_NAME = 'LatticeBuilderDB';
const DB_VERSION = 2; // Incremented for folders
const LATTICE_STORE = 'lattices';
const FOLDER_STORE = 'folders';

/**
 * Initialize the IndexedDB database
 */
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      // Create lattices object store if it doesn't exist
      if (!db.objectStoreNames.contains(LATTICE_STORE)) {
        const objectStore = db.createObjectStore(LATTICE_STORE, { keyPath: 'id' });

        // Create indexes for sorting and searching
        objectStore.createIndex('name', 'name', { unique: false });
        objectStore.createIndex('dateCreated', 'dateCreated', { unique: false });
        objectStore.createIndex('dateModified', 'dateModified', { unique: false });
        objectStore.createIndex('tags', 'tags', { unique: false, multiEntry: true });
        objectStore.createIndex('folderId', 'folderId', { unique: false });
      }

      // Create folders object store if it doesn't exist
      if (!db.objectStoreNames.contains(FOLDER_STORE)) {
        const folderStore = db.createObjectStore(FOLDER_STORE, { keyPath: 'id' });
        folderStore.createIndex('name', 'name', { unique: false });
        folderStore.createIndex('dateCreated', 'dateCreated', { unique: false });
      }
    };
  });
}

/**
 * Save a lattice to IndexedDB
 */
export async function saveLattice(lattice: SavedLattice): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([LATTICE_STORE], 'readwrite');
    const store = transaction.objectStore(LATTICE_STORE);
    const request = store.put(lattice);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

/**
 * Get a lattice by ID
 */
export async function getLattice(id: string): Promise<SavedLattice | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([LATTICE_STORE], 'readonly');
    const store = transaction.objectStore(LATTICE_STORE);
    const request = store.get(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

/**
 * Get all lattices with optional sorting
 */
export async function getAllLattices(
  sortBy: SortField = 'dateModified',
  sortDirection: SortDirection = 'desc'
): Promise<SavedLattice[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([LATTICE_STORE], 'readonly');
    const store = transaction.objectStore(LATTICE_STORE);
    const request = store.getAll();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const lattices = request.result as SavedLattice[];

      // Sort the results
      lattices.sort((a, b) => {
        let comparison = 0;

        if (sortBy === 'name') {
          comparison = a.name.localeCompare(b.name);
        } else if (sortBy === 'dateCreated') {
          comparison = a.dateCreated - b.dateCreated;
        } else if (sortBy === 'dateModified') {
          comparison = a.dateModified - b.dateModified;
        }

        return sortDirection === 'asc' ? comparison : -comparison;
      });

      resolve(lattices);
    };
  });
}

/**
 * Delete a lattice by ID
 */
export async function deleteLattice(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([LATTICE_STORE], 'readwrite');
    const store = transaction.objectStore(LATTICE_STORE);
    const request = store.delete(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

/**
 * Update lattice metadata (without loading it)
 */
export async function updateLatticeMetadata(
  id: string,
  updates: Partial<Omit<SavedLattice, 'id' | 'latticeData' | 'sageExport' | 'thumbnail'>>
): Promise<void> {
  const lattice = await getLattice(id);

  if (!lattice) {
    throw new Error('Lattice not found');
  }

  const updatedLattice: SavedLattice = {
    ...lattice,
    ...updates,
    dateModified: Date.now(), // Always update modification date
  };

  return saveLattice(updatedLattice);
}

/**
 * Search lattices by tag
 * (Placeholder for future search functionality)
 */
export async function searchLatticesByTag(tag: string): Promise<SavedLattice[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([LATTICE_STORE], 'readonly');
    const store = transaction.objectStore(LATTICE_STORE);
    const index = store.index('tags');
    const request = index.getAll(tag);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

/**
 * Clear all lattices (for testing/debugging)
 */
export async function clearAllLattices(): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([LATTICE_STORE], 'readwrite');
    const store = transaction.objectStore(LATTICE_STORE);
    const request = store.clear();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

// ==================== FOLDER OPERATIONS ====================

/**
 * Save a folder to IndexedDB
 */
export async function saveFolder(folder: Folder): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([FOLDER_STORE], 'readwrite');
    const store = transaction.objectStore(FOLDER_STORE);
    const request = store.put(folder);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

/**
 * Get a folder by ID
 */
export async function getFolder(id: string): Promise<Folder | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([FOLDER_STORE], 'readonly');
    const store = transaction.objectStore(FOLDER_STORE);
    const request = store.get(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

/**
 * Get all folders, sorted by name
 */
export async function getAllFolders(): Promise<Folder[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([FOLDER_STORE], 'readonly');
    const store = transaction.objectStore(FOLDER_STORE);
    const request = store.getAll();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const folders = request.result as Folder[];
      // Sort alphabetically by name
      folders.sort((a, b) => a.name.localeCompare(b.name));
      resolve(folders);
    };
  });
}

/**
 * Delete a folder by ID
 * Note: This will move all lattices in this folder to Uncategorized
 */
export async function deleteFolder(id: string): Promise<void> {
  const db = await openDB();

  // First, move all lattices in this folder to uncategorized
  const lattices = await getAllLattices();
  const affectedLattices = lattices.filter(l => l.folderId === id);

  for (const lattice of affectedLattices) {
    await updateLatticeMetadata(lattice.id, { folderId: '__uncategorized__' });
  }

  // Then delete the folder
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([FOLDER_STORE], 'readwrite');
    const store = transaction.objectStore(FOLDER_STORE);
    const request = store.delete(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

/**
 * Get lattices by folder ID
 */
export async function getLatticesByFolder(folderId: string): Promise<SavedLattice[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([LATTICE_STORE], 'readonly');
    const store = transaction.objectStore(LATTICE_STORE);
    const index = store.index('folderId');
    const request = index.getAll(folderId);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}
