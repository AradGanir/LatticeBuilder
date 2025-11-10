# Sage Scripts for LatticeBuilder

This directory contains Sage scripts that can be executed on lattices in LatticeBuilder. Scripts are automatically discovered and displayed in the Sage panel.

## Script Template Formula

Every Sage script must follow this exact format:

```sage
# META: name=Your Script Name
# META: description=Brief description of what the script does
# META: category=validation|computation|analysis
# META: returns=dict

# Your script code here
# P is the LatticePoset object
# selected_elements is a list of selected node labels
# result must be set to a JSON-serializable value

try:
    # Your Sage computation here

    # REQUIRED: Set the result variable
    result = {
        'key': 'value',
        'another_key': 123
    }

except Exception as e:
    result = {
        'error': str(e)
    }
```

## META Headers (Required)

All scripts MUST include these four META headers at the top:

| Header | Values | Description |
|--------|--------|-------------|
| `name` | Any string | Display name shown in the UI |
| `description` | Any string | Tooltip/description of functionality |
| `category` | `validation`, `computation`, or `analysis` | Groups scripts in the UI |
| `returns` | Usually `dict` | Return type (always use `dict`) |

## Available Variables

Your script automatically has access to:

| Variable | Type | Description |
|----------|------|-------------|
| `P` | LatticePoset | The lattice structure from the canvas |
| `selected_elements` | list[str] | Labels of nodes selected in the UI |
| `result` | Any | **REQUIRED**: Store your output here |

## The `result` Variable

**CRITICAL**: You MUST set the `result` variable for output to be displayed.

```sage
# Good - result is set
result = {
    'is_lattice': True,
    'count': 5
}

# Bad - result not set, nothing will be displayed
is_lattice = P.is_lattice()
# No result = No output!
```

## Result Format

The `result` variable must be JSON-serializable:

✅ **Allowed types:**
- Dictionaries: `{'key': 'value'}`
- Lists: `[1, 2, 3]`
- Strings: `"hello"`
- Numbers: `42`, `3.14`
- Booleans: `True`, `False`
- None: `None`

❌ **Not allowed (will be auto-converted):**
- Sage Integer objects (converted to Python int)
- Sage elements (converted to strings)
- Custom Sage objects (converted via `.python()` or stringified)

## Categories

Choose the appropriate category for your script:

- **validation**: Checks properties (is_lattice, is_modular, is_distributive)
- **computation**: Computes values (join, meet, height, rank)
- **analysis**: Analyzes structure (chains, covers, relationships)

## Complete Examples

### Example 1: Validation Script

```sage
# META: name=Check if Lattice
# META: description=Verifies if the structure is a valid lattice
# META: category=validation
# META: returns=dict

try:
    result = {
        'is_lattice': P.is_lattice(),
        'element_count': P.cardinality(),
        'has_bottom': P.has_bottom(),
        'has_top': P.has_top()
    }
except Exception as e:
    result = {'error': str(e)}
```

### Example 2: Computation with Selection

```sage
# META: name=Find Join
# META: description=Computes the join of selected elements
# META: category=computation
# META: returns=dict

try:
    if len(selected_elements) < 2:
        result = {'error': 'Select at least 2 elements'}
    else:
        elements = [P(elem) for elem in selected_elements]
        join_elem = P.join(elements)

        result = {
            'selected': selected_elements,
            'join': str(join_elem),
            'message': f'Join of {selected_elements} is {join_elem}'
        }
except Exception as e:
    result = {'error': str(e)}
```

### Example 3: Analysis Script

```sage
# META: name=Find Maximal Chains
# META: description=Lists all maximal chains
# META: category=analysis
# META: returns=dict

try:
    chains = P.maximal_chains()

    # Convert to JSON-serializable format
    chain_list = [[str(elem) for elem in chain] for chain in chains]

    result = {
        'count': len(chains),
        'chains': chain_list
    }
except Exception as e:
    result = {'error': str(e)}
```

## Common Sage Operations

Here are common operations you can use with `P`:

### Properties
```sage
P.is_lattice()           # Check if valid lattice
P.is_modular()           # Check modularity
P.is_distributive()      # Check distributivity
P.is_meet_semilattice()  # Has meet operation
P.is_join_semilattice()  # Has join operation
P.cardinality()          # Number of elements
P.height()               # Height of lattice
P.has_bottom()           # Has bottom element
P.has_top()              # Has top element
```

### Element Operations
```sage
P.bottom()               # Get bottom element
P.top()                  # Get top element
P.join([a, b, c])        # Least upper bound
P.meet([a, b, c])        # Greatest lower bound
P.rank(element)          # Height/rank of element
P.upper_covers(elem)     # Elements directly above
P.lower_covers(elem)     # Elements directly below
```

### Structure Analysis
```sage
P.maximal_chains()       # All maximal chains
P.maximal_elements()     # Maximal elements
P.minimal_elements()     # Minimal elements
P.cover_relations()      # All covering relations
P.order_ideal([elems])   # Downset of elements
P.order_filter([elems])  # Upset of elements
```

## Error Handling

Always wrap your code in try-except to handle errors gracefully:

```sage
try:
    # Your code that might fail
    result = {'success': True}

except Exception as e:
    result = {
        'error': str(e),
        'message': 'Failed to compute'
    }
```

## File Naming

- Use lowercase with underscores: `check_modular.sage`
- Use descriptive names: `find_join.sage`, not `fj.sage`
- Add `.sage` extension (required)

## Adding a New Script

1. Create a new file in `sage_scripts/` directory
2. Add the four required META headers
3. Write your Sage code
4. Set the `result` variable
5. Save the file with `.sage` extension
6. Refresh the browser - script appears automatically!

## Testing Your Script

1. Open LatticeBuilder in browser
2. Create a simple lattice (3-4 nodes)
3. Click your script button in the Sage panel
4. Check the results display

If nothing shows, check:
- Did you set `result`?
- Are META headers correct?
- Is the file saved with `.sage` extension?
- Check browser console for errors

## Script Ideas

Here are some ideas for useful scripts:

- Check if lattice is complemented
- Find complements of selected element
- Compute width of lattice
- Check if lattice is graded
- Find all sublattices
- Compute automorphism group
- Check if lattice is Boolean
- Find critical pairs for modularity
- Compute dimension of lattice
- Check if lattice is geometric

## Quick Reference Card

```sage
# Required structure
# META: name=...
# META: description=...
# META: category=validation|computation|analysis
# META: returns=dict

try:
    # Use P for the lattice
    # Use selected_elements for selections

    # MUST set result (JSON-serializable)
    result = { ... }

except Exception as e:
    result = {'error': str(e)}
```

## Converting Sage Objects to JSON

Sage objects are automatically converted:
- Sage `Integer(5)` → Python `5`
- Sage elements → Python strings via `str()`
- Objects with `.python()` method → called automatically

If you get serialization errors, explicitly convert:
```sage
result = {
    'count': int(P.cardinality()),  # Force to Python int
    'element': str(some_element)     # Force to string
}
```

## Documentation

For more Sage lattice/poset methods, see:
- [Sage Posets Documentation](https://doc.sagemath.org/html/en/reference/combinat/sage/combinat/posets/posets.html)
- [Sage Lattices Documentation](https://doc.sagemath.org/html/en/reference/combinat/sage/combinat/posets/lattices.html)

---

**Remember**: The three essential elements are:
1. Four META headers at the top
2. Access lattice via `P` variable
3. Set `result` variable with JSON-serializable data
