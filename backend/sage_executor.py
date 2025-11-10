"""
Sage script executor - safely executes Sage scripts on lattice data.

This module provides functionality to:
1. Convert lattice data to Sage LatticePoset format
2. Execute Sage scripts in a subprocess
3. Parse results back to JSON
"""

import os
import sys
import json
import subprocess
import tempfile
from typing import Dict, Any, Optional, List


def lattice_to_sage_code(nodes: List[Dict], edges: List[Dict]) -> str:
    """
    Convert lattice data to Sage LatticePoset initialization code.

    Args:
        nodes: List of node dictionaries with 'id' and 'label' fields
        edges: List of edge dictionaries with 'from' and 'to' fields

    Returns:
        String of Sage code that creates the LatticePoset
    """
    # Build adjacency list: each node maps to its direct successors
    adjacency = {}

    # Initialize all nodes with empty arrays
    for node in nodes:
        adjacency[node['label']] = []

    # Add edges (from -> to means 'from' covers 'to')
    for edge in edges:
        # Find node labels from IDs
        from_node = next((n for n in nodes if n['id'] == edge['from']), None)
        to_node = next((n for n in nodes if n['id'] == edge['to']), None)

        if from_node and to_node:
            adjacency[from_node['label']].append(to_node['label'])

    # Build the dictionary string for Sage
    entries = []
    for node_label, successors in adjacency.items():
        successor_list = ', '.join(f"'{s}'" for s in successors)
        entries.append(f"    '{node_label}': [{successor_list}]")

    sage_dict = '{\n' + ',\n'.join(entries) + '\n}'
    sage_code = f"P = LatticePoset({sage_dict})\n"

    return sage_code


def execute_sage_script(
    script_path: str,
    lattice_nodes: List[Dict],
    lattice_edges: List[Dict],
    additional_vars: Optional[Dict[str, Any]] = None,
    timeout: int = 30,
    use_dual: bool = False
) -> Dict[str, Any]:
    """
    Execute a Sage script with the given lattice data.

    Args:
        script_path: Path to the .sage script file
        lattice_nodes: List of node dictionaries
        lattice_edges: List of edge dictionaries
        additional_vars: Additional variables to inject (e.g., selected_elements)
        timeout: Maximum execution time in seconds

    Returns:
        Dictionary with execution results:
        {
            'success': bool,
            'result': Any,  # The 'result' variable from the script
            'stdout': str,
            'stderr': str,
            'error': Optional[str]
        }
    """
    if not os.path.exists(script_path):
        return {
            'success': False,
            'result': None,
            'stdout': '',
            'stderr': '',
            'error': f'Script file not found: {script_path}'
        }

    try:
        # Read the script content
        with open(script_path, 'r', encoding='utf-8') as f:
            script_content = f.read()

        # Create a temporary file to hold the complete Sage code
        with tempfile.NamedTemporaryFile(mode='w', suffix='.sage', delete=False) as temp_file:
            temp_path = temp_file.name

            # Write the complete Sage code
            temp_file.write("# Auto-generated wrapper for Sage script execution\n")
            temp_file.write("import json\n\n")

            # Initialize the lattice
            lattice_code = lattice_to_sage_code(lattice_nodes, lattice_edges)
            temp_file.write("# Lattice initialization\n")
            temp_file.write(lattice_code)
            temp_file.write("\n")

            # Apply dual transformation if requested (except for counting.sage)
            script_name = os.path.basename(script_path)
            if use_dual and script_name != 'counting.sage':
                temp_file.write("# Apply dual transformation for join-closed operations\n")
                temp_file.write("P = P.dual()\n")
                temp_file.write("\n")

            # Inject additional variables if provided
            if additional_vars:
                temp_file.write("# Additional variables\n")
                for var_name, var_value in additional_vars.items():
                    # Safely serialize the value to Python code
                    temp_file.write(f"{var_name} = {repr(var_value)}\n")
                temp_file.write("\n")

            # Initialize result variable
            temp_file.write("# Initialize result\n")
            temp_file.write("result = None\n\n")

            # Write the actual script content (excluding META comments)
            temp_file.write("# User script\n")
            script_lines = [line for line in script_content.split('\n')
                          if not line.strip().startswith('# META:')]
            temp_file.write('\n'.join(script_lines))
            temp_file.write("\n\n")

            # Output the result as JSON
            temp_file.write("# Output result as JSON\n")
            temp_file.write("def sage_to_python(obj):\n")
            temp_file.write("    '''Convert Sage objects to Python primitives'''\n")
            temp_file.write("    if isinstance(obj, dict):\n")
            temp_file.write("        return {str(k): sage_to_python(v) for k, v in obj.items()}\n")
            temp_file.write("    elif isinstance(obj, (list, tuple)):\n")
            temp_file.write("        return [sage_to_python(item) for item in obj]\n")
            temp_file.write("    elif hasattr(obj, 'python'):\n")
            temp_file.write("        return obj.python()\n")
            temp_file.write("    elif isinstance(obj, (int, float, str, bool, type(None))):\n")
            temp_file.write("        return obj\n")
            temp_file.write("    else:\n")
            temp_file.write("        try:\n")
            temp_file.write("            return int(obj)\n")
            temp_file.write("        except:\n")
            temp_file.write("            try:\n")
            temp_file.write("                return float(obj)\n")
            temp_file.write("            except:\n")
            temp_file.write("                return str(obj)\n")
            temp_file.write("\n")
            temp_file.write("if result is not None:\n")
            temp_file.write("    print('__SAGE_RESULT_START__')\n")
            temp_file.write("    print(json.dumps(sage_to_python(result)))\n")
            temp_file.write("    print('__SAGE_RESULT_END__')\n")

        # Execute the Sage script
        sage_command = ['sage', temp_path]

        result = subprocess.run(
            sage_command,
            capture_output=True,
            text=True,
            timeout=timeout
        )

        # Parse the output
        stdout = result.stdout
        stderr = result.stderr

        # Extract the result JSON from stdout
        script_result = None
        if '__SAGE_RESULT_START__' in stdout:
            start_marker = '__SAGE_RESULT_START__'
            end_marker = '__SAGE_RESULT_END__'
            start_idx = stdout.find(start_marker) + len(start_marker)
            end_idx = stdout.find(end_marker)

            if start_idx > len(start_marker) - 1 and end_idx > start_idx:
                json_str = stdout[start_idx:end_idx].strip()
                try:
                    script_result = json.loads(json_str)
                except json.JSONDecodeError as e:
                    stderr += f"\nError parsing result JSON: {e}"

        # Clean up temporary file
        try:
            os.unlink(temp_path)
        except:
            pass

        # Check if execution was successful
        success = result.returncode == 0

        return {
            'success': success,
            'result': script_result,
            'stdout': stdout,
            'stderr': stderr,
            'error': None if success else f'Script exited with code {result.returncode}'
        }

    except subprocess.TimeoutExpired:
        return {
            'success': False,
            'result': None,
            'stdout': '',
            'stderr': '',
            'error': f'Script execution timed out after {timeout} seconds'
        }
    except Exception as e:
        return {
            'success': False,
            'result': None,
            'stdout': '',
            'stderr': '',
            'error': f'Execution error: {str(e)}'
        }


def check_sage_available() -> bool:
    """
    Check if Sage is available on the system.

    Returns:
        True if 'sage' command is available, False otherwise
    """
    try:
        result = subprocess.run(
            ['sage', '--version'],
            capture_output=True,
            text=True,
            timeout=5
        )
        return result.returncode == 0
    except:
        return False
