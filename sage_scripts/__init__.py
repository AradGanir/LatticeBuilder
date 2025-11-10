"""
Sage script metadata parser and utilities.

This module provides functionality to discover and parse Sage scripts
with embedded metadata headers.
"""

import os
import re
from typing import Dict, List, Optional, Any
from dataclasses import dataclass


@dataclass
class ScriptMetadata:
    """Metadata extracted from a Sage script file."""
    name: str
    description: str
    category: str
    returns: str
    file_path: str

    def to_dict(self) -> Dict[str, Any]:
        """Convert metadata to dictionary format."""
        return {
            'name': self.name,
            'description': self.description,
            'category': self.category,
            'returns': self.returns,
            'file_path': self.file_path,
        }


def parse_script_metadata(file_path: str) -> Optional[ScriptMetadata]:
    """
    Parse metadata from a Sage script file.

    Metadata format:
        # META: name=Script Name
        # META: description=Description of what it does
        # META: category=validation
        # META: returns=dict

    Args:
        file_path: Path to the .sage script file

    Returns:
        ScriptMetadata object if valid metadata found, None otherwise
    """
    if not os.path.exists(file_path):
        return None

    metadata = {
        'name': '',
        'description': '',
        'category': 'general',
        'returns': 'dict',
        'file_path': file_path,
    }

    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            for line in f:
                line = line.strip()

                # Only parse META comments at the beginning of the file
                if not line.startswith('# META:'):
                    # Stop parsing once we hit non-META content
                    if line and not line.startswith('#'):
                        break
                    continue

                # Extract key=value from META comment
                match = re.match(r'# META:\s*(\w+)=(.+)', line)
                if match:
                    key, value = match.groups()
                    key = key.strip()
                    value = value.strip()

                    if key in metadata:
                        metadata[key] = value
    except Exception as e:
        print(f"Error parsing metadata from {file_path}: {e}")
        return None

    # Validate required fields
    if not metadata['name'] or not metadata['description']:
        return None

    return ScriptMetadata(**metadata)


def discover_scripts(scripts_dir: str = None) -> List[ScriptMetadata]:
    """
    Discover all Sage scripts in the scripts directory.

    Args:
        scripts_dir: Path to scripts directory. Defaults to this module's directory.

    Returns:
        List of ScriptMetadata objects for all valid scripts found
    """
    if scripts_dir is None:
        scripts_dir = os.path.dirname(os.path.abspath(__file__))

    scripts = []

    try:
        for filename in os.listdir(scripts_dir):
            if filename.endswith('.sage'):
                file_path = os.path.join(scripts_dir, filename)
                metadata = parse_script_metadata(file_path)
                if metadata:
                    scripts.append(metadata)
    except Exception as e:
        print(f"Error discovering scripts in {scripts_dir}: {e}")

    return scripts


def get_script_content(file_path: str) -> Optional[str]:
    """
    Read the full content of a Sage script file.

    Args:
        file_path: Path to the .sage script file

    Returns:
        Script content as string, or None if file cannot be read
    """
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return f.read()
    except Exception as e:
        print(f"Error reading script from {file_path}: {e}")
        return None
