/**
 * LocalStorage utilities for saving/loading lattices
 */

import type { LatticeData } from '../types';

const STORAGE_KEY = 'latticebuilder_data';

export const saveToLocalStorage = (lattice: LatticeData): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lattice));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
    throw new Error('Failed to save lattice');
  }
};

export const loadFromLocalStorage = (): LatticeData | null => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return null;
    return JSON.parse(data) as LatticeData;
  } catch (error) {
    console.error('Failed to load from localStorage:', error);
    return null;
  }
};

export const clearLocalStorage = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};

export const exportToJSON = (lattice: LatticeData): void => {
  const dataStr = JSON.stringify(lattice, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `lattice_${Date.now()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
