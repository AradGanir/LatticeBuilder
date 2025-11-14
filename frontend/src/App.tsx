/**
 * Main App component
 */

import { useCallback, useState } from 'react';
import { Canvas } from './components/Canvas';
import { Toolbar } from './components/Toolbar';
import { SagePanel } from './components/SagePanel';
import { ShortcutsModal } from './components/ShortcutsModal';
import { useCanvasState } from './hooks/useCanvasState';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { saveToLocalStorage, loadFromLocalStorage } from './utils/storage';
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

  const [showShortcutsModal, setShowShortcutsModal] = useState(false);

  const handleSave = useCallback(() => {
    const lattice = getLatticeData();
    saveToLocalStorage(lattice);
    alert('Lattice saved to browser storage!');
  }, [getLatticeData]);

  const handleLoad = useCallback(() => {
    const lattice = loadFromLocalStorage();
    if (lattice) {
      loadLattice(lattice);
      alert(`Loaded lattice with ${lattice.nodes.length} nodes and ${lattice.edges.length} edges`);
    } else {
      alert('No saved lattice found in browser storage');
    }
  }, [loadLattice]);

  const handleExport = useCallback(() => {
    const lattice = getLatticeData();
    copyToClipboard(lattice);
  }, [getLatticeData]);

  const handleClear = useCallback(() => {
    if (confirm('Are you sure you want to clear the canvas?')) {
      clear();
    }
  }, [clear]);

  const handleLoadTemplate = useCallback((templateIndex: number) => {
    const template = latticeTemplates[templateIndex];
    if (template) {
      const lattice = template.generate();
      if (lattice.nodes.length > 0) {
        loadLattice(lattice);
      }
    }
  }, [loadLattice]);

  const handleImportSage = useCallback(() => {
    const lattice = importFromSagePrompt();
    if (lattice) {
      loadLattice(lattice);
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
          onLoad={handleLoad}
          onExport={handleExport}
          onImportSage={handleImportSage}
          onLoadTemplate={handleLoadTemplate}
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
            {canUndo && <span style={{ cursor: 'pointer' }} onClick={undo} title="Undo (Ctrl+Z)">↶</span>}
            {canRedo && <span style={{ cursor: 'pointer' }} onClick={redo} title="Redo (Ctrl+Shift+Z)">↷</span>}
          </div>
        </div>

        <SagePanel
          latticeData={getLatticeData()}
          selectedNodeIds={selectedNodeIds}
        />
      </div>

      {/* Modals */}
      {showShortcutsModal && (
        <ShortcutsModal onClose={() => setShowShortcutsModal(false)} />
      )}
    </div>
  );
}

export default App;
