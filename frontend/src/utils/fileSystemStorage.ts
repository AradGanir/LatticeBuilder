/**
 * File system storage using File System Access API
 */

import type { SavedLattice, Folder } from '../types/storage';

const LATTICES_DIR = 'lattices';
const FOLDERS_FILE = 'folders.json';
const SETTINGS_FILE = 'settings.json';

interface StorageSettings {
  lastSync: number;
  version: number;
}

/**
 * Request permission to access a directory
 */
export async function requestDirectoryAccess(): Promise<FileSystemDirectoryHandle | null> {
  try {
    // Check if File System Access API is supported
    if (!('showDirectoryPicker' in window)) {
      throw new Error('File System Access API is not supported in this browser');
    }

    const dirHandle = await (window as any).showDirectoryPicker({
      mode: 'readwrite',
      startIn: 'documents',
    });

    // Store the directory handle in IndexedDB for future use
    await storeDirectoryHandle(dirHandle);

    return dirHandle;
  } catch (error) {
    console.error('Error requesting directory access:', error);
    return null;
  }
}

/**
 * Get the stored directory handle
 */
export async function getStoredDirectoryHandle(): Promise<FileSystemDirectoryHandle | null> {
  try {
    const db = await openHandleDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(['handles'], 'readonly');
      const store = transaction.objectStore('handles');
      const request = store.get('latticeDirectory');

      request.onsuccess = async () => {
        const handle = request.result?.handle;
        if (handle) {
          // Verify we still have permission
          const permission = await handle.queryPermission({ mode: 'readwrite' });
          if (permission === 'granted') {
            resolve(handle);
          } else {
            // Request permission again
            const newPermission = await handle.requestPermission({ mode: 'readwrite' });
            if (newPermission === 'granted') {
              resolve(handle);
            } else {
              resolve(null);
            }
          }
        } else {
          resolve(null);
        }
      };

      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Error getting stored directory handle:', error);
    return null;
  }
}

/**
 * Store directory handle in IndexedDB
 */
async function storeDirectoryHandle(handle: FileSystemDirectoryHandle): Promise<void> {
  const db = await openHandleDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['handles'], 'readwrite');
    const store = transaction.objectStore('handles');
    const request = store.put({ id: 'latticeDirectory', handle });

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

/**
 * Open the handle storage database
 */
function openHandleDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('LatticeHandles', 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains('handles')) {
        db.createObjectStore('handles', { keyPath: 'id' });
      }
    };
  });
}

/**
 * Save a lattice to file system
 */
export async function saveLatticeToFile(
  dirHandle: FileSystemDirectoryHandle,
  lattice: SavedLattice
): Promise<void> {
  try {
    // Create lattices directory if it doesn't exist
    const latticesDir = await dirHandle.getDirectoryHandle(LATTICES_DIR, { create: true });

    // Create file for this lattice
    const fileName = `${lattice.id}.json`;
    const fileHandle = await latticesDir.getFileHandle(fileName, { create: true });
    const writable = await fileHandle.createWritable();

    await writable.write(JSON.stringify(lattice, null, 2));
    await writable.close();
  } catch (error) {
    console.error('Error saving lattice to file:', error);
    throw error;
  }
}

/**
 * Load all lattices from file system
 */
export async function loadLatticesFromFiles(
  dirHandle: FileSystemDirectoryHandle
): Promise<SavedLattice[]> {
  try {
    const lattices: SavedLattice[] = [];

    // Check if lattices directory exists
    let latticesDir: FileSystemDirectoryHandle;
    try {
      latticesDir = await dirHandle.getDirectoryHandle(LATTICES_DIR);
    } catch {
      // Directory doesn't exist yet
      return [];
    }

    // Read all .json files
    for await (const entry of (latticesDir as any).values()) {
      if (entry.kind === 'file' && entry.name.endsWith('.json')) {
        const fileHandle = await latticesDir.getFileHandle(entry.name);
        const file = await fileHandle.getFile();
        const text = await file.text();
        const lattice = JSON.parse(text) as SavedLattice;
        lattices.push(lattice);
      }
    }

    return lattices;
  } catch (error) {
    console.error('Error loading lattices from files:', error);
    throw error;
  }
}

/**
 * Delete a lattice file
 */
export async function deleteLatticeFile(
  dirHandle: FileSystemDirectoryHandle,
  id: string
): Promise<void> {
  try {
    const latticesDir = await dirHandle.getDirectoryHandle(LATTICES_DIR);
    await latticesDir.removeEntry(`${id}.json`);
  } catch (error) {
    console.error('Error deleting lattice file:', error);
    throw error;
  }
}

/**
 * Save folders to file system
 */
export async function saveFoldersToFile(
  dirHandle: FileSystemDirectoryHandle,
  folders: Folder[]
): Promise<void> {
  try {
    const fileHandle = await dirHandle.getFileHandle(FOLDERS_FILE, { create: true });
    const writable = await fileHandle.createWritable();

    await writable.write(JSON.stringify(folders, null, 2));
    await writable.close();
  } catch (error) {
    console.error('Error saving folders to file:', error);
    throw error;
  }
}

/**
 * Load folders from file system
 */
export async function loadFoldersFromFile(
  dirHandle: FileSystemDirectoryHandle
): Promise<Folder[]> {
  try {
    const fileHandle = await dirHandle.getFileHandle(FOLDERS_FILE);
    const file = await fileHandle.getFile();
    const text = await file.text();
    return JSON.parse(text) as Folder[];
  } catch {
    // File doesn't exist yet
    return [];
  }
}

/**
 * Save settings to file system
 */
export async function saveSettingsToFile(
  dirHandle: FileSystemDirectoryHandle,
  settings: StorageSettings
): Promise<void> {
  try {
    const fileHandle = await dirHandle.getFileHandle(SETTINGS_FILE, { create: true });
    const writable = await fileHandle.createWritable();

    await writable.write(JSON.stringify(settings, null, 2));
    await writable.close();
  } catch (error) {
    console.error('Error saving settings to file:', error);
    throw error;
  }
}

/**
 * Load settings from file system
 */
export async function loadSettingsFromFile(
  dirHandle: FileSystemDirectoryHandle
): Promise<StorageSettings | null> {
  try {
    const fileHandle = await dirHandle.getFileHandle(SETTINGS_FILE);
    const file = await fileHandle.getFile();
    const text = await file.text();
    return JSON.parse(text) as StorageSettings;
  } catch {
    return null;
  }
}

/**
 * Check if File System Access API is supported
 */
export function isFileSystemAccessSupported(): boolean {
  try {
    return typeof (window as any).showDirectoryPicker === 'function';
  } catch {
    return false;
  }
}
