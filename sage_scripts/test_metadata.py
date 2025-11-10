"""
Test script to verify metadata parsing works correctly.

Run this to verify the sage_scripts module can discover and parse script metadata.
"""

import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sage_scripts import discover_scripts, parse_script_metadata, get_script_content


def test_metadata_parsing():
    """Test parsing metadata from individual script files."""
    print("Testing metadata parsing...")
    print("=" * 60)

    scripts_dir = os.path.dirname(os.path.abspath(__file__))

    test_files = [
        'is_lattice.sage',
        'find_join.sage',
        'find_meet.sage',
        'count_elements.sage',
    ]

    for filename in test_files:
        file_path = os.path.join(scripts_dir, filename)

        if not os.path.exists(file_path):
            print(f"\nERROR: {filename} not found")
            continue

        metadata = parse_script_metadata(file_path)

        if metadata:
            print(f"\n{filename}:")
            print(f"  Name: {metadata.name}")
            print(f"  Description: {metadata.description}")
            print(f"  Category: {metadata.category}")
            print(f"  Returns: {metadata.returns}")
            print(f"  Path: {metadata.file_path}")
        else:
            print(f"\nERROR: Could not parse metadata from {filename}")

    print("\n" + "=" * 60)


def test_script_discovery():
    """Test automatic discovery of all scripts."""
    print("\nTesting script discovery...")
    print("=" * 60)

    scripts = discover_scripts()

    print(f"\nFound {len(scripts)} script(s):\n")

    for script in scripts:
        print(f"  - {script.name}")
        print(f"    Category: {script.category}")
        print(f"    Description: {script.description}")
        print()

    print("=" * 60)


def test_script_content():
    """Test reading script content."""
    print("\nTesting script content reading...")
    print("=" * 60)

    scripts_dir = os.path.dirname(os.path.abspath(__file__))
    test_file = os.path.join(scripts_dir, 'is_lattice.sage')

    content = get_script_content(test_file)

    if content:
        lines = content.split('\n')
        print(f"\nRead {len(lines)} lines from is_lattice.sage")
        print(f"First 10 lines:\n")
        for i, line in enumerate(lines[:10], 1):
            print(f"  {i}: {line}")
    else:
        print("\nERROR: Could not read script content")

    print("\n" + "=" * 60)


if __name__ == '__main__':
    print("\nSage Scripts Metadata Parser Test")
    print("=" * 60)

    test_metadata_parsing()
    test_script_discovery()
    test_script_content()

    print("\nAll tests completed!")
