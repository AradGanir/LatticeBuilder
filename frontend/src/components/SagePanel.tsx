/**
 * SagePanel component - interface for running Sage scripts
 */

import { useState, useEffect } from 'react';
import type { LatticeData } from '../types';

interface SageScript {
  name: string;
  description: string;
  category: string;
  returns: string;
  file_path: string;
}

interface SagePanelProps {
  latticeData: LatticeData;
  selectedNodeIds: Set<string>;
  onResultsUpdate?: (scriptName: string, results: string, success: boolean, useJoinClosed: boolean) => void;
}

interface ScriptResult {
  success: boolean;
  result: any;
  stdout: string;
  stderr: string;
  error: string | null;
}

export const SagePanel = ({ latticeData, selectedNodeIds, onResultsUpdate }: SagePanelProps) => {
  const [scripts, setScripts] = useState<SageScript[]>([]);
  const [sageAvailable, setSageAvailable] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [executing, setExecuting] = useState<boolean>(false);
  const [lastResult, setLastResult] = useState<ScriptResult | null>(null);
  const [useJoinClosed, setUseJoinClosed] = useState<boolean>(false);

  // Fetch Sage status and available scripts on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Check Sage status
        const statusResponse = await fetch('http://localhost:8000/api/sage/status');
        const statusData = await statusResponse.json();
        setSageAvailable(statusData.sage_available);

        // Fetch available scripts
        const scriptsResponse = await fetch('http://localhost:8000/api/sage/scripts');
        const scriptsData = await scriptsResponse.json();
        setScripts(scriptsData);
      } catch (error) {
        console.error('Error fetching Sage data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Execute selected script
  const handleRunScript = async (scriptName: string) => {
    if (!sageAvailable) {
      alert('Sage is not available on this system.');
      return;
    }

    if (latticeData.nodes.length === 0) {
      alert('Please create a lattice first.');
      return;
    }

    setExecuting(true);
    setLastResult(null);

    // Extract script name from file path (remove .sage extension)
    const scriptFileName = scriptName.split('/').pop()?.replace('.sage', '') || '';

    try {

      // Prepare additional variables (e.g., selected elements)
      const selectedElements = Array.from(selectedNodeIds)
        .map(id => latticeData.nodes.find(n => n.id === id)?.label)
        .filter(Boolean);

      const requestBody = {
        script_name: scriptFileName,
        lattice: latticeData,
        additional_vars: {
          selected_elements: selectedElements,
        },
        use_dual: useJoinClosed,
      };

      const response = await fetch('http://localhost:8000/api/sage/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json();
      setLastResult(result);

      // Call onResultsUpdate callback if provided
      if (onResultsUpdate) {
        const resultStr = result.success && result.result
          ? (typeof result.result === 'string'
              ? result.result
              : JSON.stringify(result.result, null, 2))
          : (result.error || 'Script execution failed');

        onResultsUpdate(scriptFileName, resultStr, result.success, useJoinClosed);
      }
    } catch (error) {
      console.error('Error executing script:', error);
      const errorResult = {
        success: false,
        result: null,
        stdout: '',
        stderr: '',
        error: `Network error: ${error}`,
      };
      setLastResult(errorResult);

      // Call onResultsUpdate with error if provided
      if (onResultsUpdate) {
        onResultsUpdate(scriptFileName || 'Unknown Script', `Error: ${error}`, false, useJoinClosed);
      }
    } finally {
      setExecuting(false);
    }
  };

  // Group scripts by category
  const scriptsByCategory = scripts.reduce((acc, script) => {
    if (!acc[script.category]) {
      acc[script.category] = [];
    }
    acc[script.category].push(script);
    return acc;
  }, {} as Record<string, SageScript[]>);

  if (loading) {
    return (
      <div className="sage-panel">
        <h3>Sage Integration</h3>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="sage-panel">
      <h3>Sage Integration</h3>

      {/* Sage Status */}
      <div className="sage-status">
        <span className={`status-indicator ${sageAvailable ? 'available' : 'unavailable'}`}>
          {sageAvailable ? 'Sage Available' : 'Sage Not Available'}
        </span>
      </div>

      {/* Meet/Join Toggle */}
      <div className="sage-mode-toggle">
        <label>
          <input
            type="checkbox"
            checked={useJoinClosed}
            onChange={(e) => setUseJoinClosed(e.target.checked)}
          />
          <span className="toggle-label">
            {useJoinClosed ? 'Join-Closed (Saturated)' : 'Meet-Closed (Cosaturated)'}
          </span>
        </label>
        <p className="toggle-description">
          {useJoinClosed
            ? 'Using P for join-closed subsets (saturated transfer systems)'
            : 'Using P.dual() for meet-closed subsets (cosaturated transfer systems)'}
        </p>
      </div>

      {/* Scripts List */}
      <div className="sage-scripts">
        {scripts.length === 0 ? (
          <p>No Sage scripts found.</p>
        ) : (
          Object.entries(scriptsByCategory).map(([category, categoryScripts]) => (
            <div key={category} className="script-category">
              <h4 className="category-title">{category}</h4>
              {categoryScripts.map((script) => (
                <button
                  key={script.file_path}
                  className="script-button"
                  onClick={() => handleRunScript(script.file_path)}
                  disabled={!sageAvailable || executing}
                  title={script.description}
                >
                  {script.name}
                </button>
              ))}
            </div>
          ))
        )}
      </div>

      {/* Execution Status */}
      {executing && (
        <div className="sage-executing">
          <p>Executing script...</p>
        </div>
      )}

      {/* Results Display */}
      {lastResult && (
        <div className={`sage-result ${lastResult.success ? 'success' : 'error'}`}>
          <h4>Results</h4>

          {lastResult.success && lastResult.result && (
            <div className="result-data">
              <pre>{typeof lastResult.result === 'string'
                ? lastResult.result
                : JSON.stringify(lastResult.result, null, 2)}</pre>
            </div>
          )}

          {lastResult.error && (
            <div className="result-error">
              <strong>Error:</strong>
              <pre>{lastResult.error}</pre>
            </div>
          )}

          {lastResult.stderr && (
            <div className="result-stderr">
              <details>
                <summary>Debug Output</summary>
                <pre>{lastResult.stderr}</pre>
              </details>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
