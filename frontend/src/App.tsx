/**
 * Main App component
 */

import { useCallback, useState, useEffect } from 'react';
import { Canvas } from './components/Canvas';
import { Toolbar } from './components/Toolbar';
import { SagePanel } from './components/SagePanel';
import { ShortcutsModal } from './components/ShortcutsModal';
import { SaveLatticeModal } from './components/SaveLatticeModal';
import { LatticeLibrary } from './components/LatticeLibrary';
import { useCanvasState } from './hooks/useCanvasState';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useLatticeStorageAPI as useLatticeStorage } from './hooks/useLatticeStorageAPI';
import { copyToClipboard } from './utils/sageExport';
import { importFromSagePrompt } from './utils/sageImport';
import { latticeTemplates } from './utils/latticeTemplates';
import './App.css';

function App() {
  const {
    nodes,
    edges,
    selectedNodeIds,
    selectedEdgeIds,
    currentTool,
    addNode,
    updateNode,
    addEdge,
    deleteNode,
    toggleNodeSelection,
    toggleEdgeSelection,
    clearSelection,
    invertSelection,
    selectNodesAtLevel,
    selectNeighbors,
    setMultipleNodesSelection,
    deleteSelected,
    setCurrentTool,
    loadLattice,
    getLatticeData,
    clear,
    undo,
    redo,
    canUndo,
    canRedo,
    copySelected,
    paste,
  } = useCanvasState();

  const {
    lattices,
    folders,
    isLoading: isLoadingLattices,
    fileSystemEnabled,
    isFileSystemSupported,
    loadLattices,
    loadFolders,
    saveLattice,
    saveFolder,
    deleteLattice,
    deleteFolder,
    updateLatticeMetadata,
    enableFileSystemStorage,
    disableFileSystemStorage,
  } = useLatticeStorage();

  const [showShortcutsModal, setShowShortcutsModal] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const [sageResults, setSageResults] = useState<Array<{scriptName: string; result: string; timestamp: number; success: boolean; useJoinClosed: boolean}>>([]);
  const [currentLatticeId, setCurrentLatticeId] = useState<string | null>(null);

  // Load folders on mount
  useEffect(() => {
    loadFolders();
  }, [loadFolders]);

  // Clear sage results when lattice structure changes
  useEffect(() => {
    // Only clear if we have results to clear
    if (sageResults.length > 0) {
      setSageResults([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes.length, edges.length]);

  // Handle Sage results from main canvas
  const handleSageResultsUpdate = useCallback((scriptName: string, result: string, success: boolean, useJoinClosed: boolean) => {
    const newResult = {
      scriptName,
      result,
      timestamp: Date.now(),
      success,
      useJoinClosed,
    };
    setSageResults(prev => [...prev, newResult]);
  }, []);

  const handleClearSageResults = useCallback(() => {
    setSageResults([]);
  }, []);

  const handleSave = useCallback(() => {
    setShowSaveModal(true);
  }, []);

  const handleSaveToStorage = useCallback(async (data: {
    name: string;
    description: string;
    tags: string[];
    folderId: string;
    dateCreated: number;
    dateModified: number;
    notes: string;
    executionResults?: string;
  }) => {
    const latticeData = getLatticeData();
    await saveLattice({
      ...data,
      latticeData,
    }, currentLatticeId || undefined);

    if (currentLatticeId) {
      alert('Lattice updated in library!');
    } else {
      alert('Lattice saved to library!');
    }

    // Keep the current lattice ID if we just updated it
    if (!currentLatticeId) {
      // If it was a new save, we could set the ID here, but saveLattice doesn't return it currently
      // For now, we'll just clear the sage results
      setSageResults([]);
    }
  }, [getLatticeData, saveLattice, currentLatticeId]);

  const handleOpenLibrary = useCallback(() => {
    setShowLibrary(true);
  }, []);

  const handleLoadFromLibrary = useCallback(async (savedLattice: any) => {
    loadLattice(savedLattice.latticeData);
    setCurrentLatticeId(savedLattice.id);
    setSageResults([]); // Clear any existing sage results when loading a lattice
    alert(`Loaded "${savedLattice.name}" from library. You can now edit and save changes.`);
  }, [loadLattice]);

  const handleExport = useCallback(() => {
    const lattice = getLatticeData();
    copyToClipboard(lattice);
  }, [getLatticeData]);

  const handleClear = useCallback(() => {
    if (confirm('Are you sure you want to clear the canvas? This will start a new lattice.')) {
      clear();
      setCurrentLatticeId(null);
      setSageResults([]);
    }
  }, [clear]);

  const handleLoadTemplate = useCallback((templateIndex: number) => {
    const template = latticeTemplates[templateIndex];
    if (template) {
      const lattice = template.generate();
      if (lattice.nodes.length > 0) {
        loadLattice(lattice);
        setCurrentLatticeId(null);
        setSageResults([]);
      }
    }
  }, [loadLattice]);

  const handleImportSage = useCallback(() => {
    const lattice = importFromSagePrompt();
    if (lattice) {
      loadLattice(lattice);
      setCurrentLatticeId(null);
      setSageResults([]);
      alert(`Imported lattice with ${lattice.nodes.length} nodes and ${lattice.edges.length} edges`);
    }
  }, [loadLattice]);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onDelete: deleteSelected,
    onUndo: undo,
    onRedo: redo,
    onCopy: copySelected,
    onPaste: paste,
    onSetTool: setCurrentTool,
    onClearSelection: clearSelection,
    onShowHelp: () => setShowShortcutsModal(true),
    canUndo,
    canRedo,
  });

  return (
    <div className="app">
      <header className="app-header">
        <h1>LatticeBuilder</h1>
        <p className="subtitle">Interactive Lattice Editor</p>
      </header>

      <div className="app-content">
        <Toolbar
          currentTool={currentTool}
          onToolChange={setCurrentTool}
          onDelete={deleteSelected}
          onClear={handleClear}
          onSave={handleSave}
          onOpenLibrary={handleOpenLibrary}
          onExport={handleExport}
          onImportSage={handleImportSage}
          onLoadTemplate={handleLoadTemplate}
          fileSystemEnabled={fileSystemEnabled}
          isFileSystemSupported={isFileSystemSupported}
          onEnableFileSystem={enableFileSystemStorage}
          onDisableFileSystem={disableFileSystemStorage}
        />

        <div className="canvas-container">
          <Canvas
            nodes={nodes}
            edges={edges}
            selectedNodeIds={selectedNodeIds}
            selectedEdgeIds={selectedEdgeIds}
            currentTool={currentTool}
            onAddNode={addNode}
            onUpdateNode={updateNode}
            onAddEdge={addEdge}
            onDeleteNode={deleteNode}
            onToggleNodeSelection={toggleNodeSelection}
            onToggleEdgeSelection={toggleEdgeSelection}
            onClearSelection={clearSelection}
            onSelectNodesAtLevel={selectNodesAtLevel}
            onSelectNeighbors={selectNeighbors}
            onInvertSelection={invertSelection}
            onSetMultipleNodesSelection={setMultipleNodesSelection}
          />

          <div className="canvas-info">
            <span>Nodes: {nodes.length}</span>
            <span>Edges: {edges.length}</span>
            <span>Selected: {selectedNodeIds.size + selectedEdgeIds.size}</span>
            <span>Tool: {currentTool}</span>
            {currentLatticeId && (
              <span style={{
                backgroundColor: '#dcfce7',
                color: '#15803d',
                padding: '2px 8px',
                borderRadius: '10px',
                fontSize: '12px',
                fontWeight: 600
              }}>
                Editing: {lattices.find(l => l.id === currentLatticeId)?.name || 'Saved Lattice'}
              </span>
            )}
            {canUndo && <span style={{ cursor: 'pointer' }} onClick={undo} title="Undo (Ctrl+Z)">↶</span>}
            {canRedo && <span style={{ cursor: 'pointer' }} onClick={redo} title="Redo (Ctrl+Shift+Z)">↷</span>}
          </div>
        </div>

        <SagePanel
          latticeData={getLatticeData()}
          selectedNodeIds={selectedNodeIds}
          onResultsUpdate={handleSageResultsUpdate}
        />
      </div>

      {/* Modals */}
      {showShortcutsModal && (
        <ShortcutsModal onClose={() => setShowShortcutsModal(false)} />
      )}

      {showSaveModal && (
        <SaveLatticeModal
          latticeData={getLatticeData()}
          folders={folders}
          sageResults={sageResults}
          onClearSageResults={handleClearSageResults}
          onSave={handleSaveToStorage}
          onClose={() => setShowSaveModal(false)}
          existingData={currentLatticeId ? lattices.find(l => l.id === currentLatticeId) : undefined}
        />
      )}

      {showLibrary && (
        <LatticeLibrary
          lattices={lattices}
          folders={folders}
          isLoading={isLoadingLattices}
          onLoad={handleLoadFromLibrary}
          onDelete={deleteLattice}
          onUpdateMetadata={updateLatticeMetadata}
          onRefresh={loadLattices}
          onSaveFolder={saveFolder}
          onDeleteFolder={deleteFolder}
          onClose={() => setShowLibrary(false)}
        />
      )}
    </div>
  );
}

export default App;
