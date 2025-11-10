# Required structure
# META: name=Partition Meet-Closed Subsets
# META: description=Partitions meet-closed subsets based on selected elements
# META: category=analysis
# META: returns=object

from copy import deepcopy
from sage.data_structures.bitset import Bitset


def partition_meet_closed(P, selected_elements):
    """
    Count meet-closed subsets partitioned by which selected elements they contain.

    Uses EXACTLY the same algorithm as the counting code (s(P.dual())).
    """
    # Store original elements with their order
    original_elements_list = list(P)

    # Dual and relabel - like counting code
    P_work = P.dual()
    elements_before_relabel = list(P_work)  # Same elements as original
    P_work = P_work.relabel()
    m = P_work.join_matrix()
    n = len(P_work)

    # After relabel(), elements are 0, 1, 2, ..., n-1
    # We need to map: integer index i -> original element label
    # list(P_work) after relabel gives [0, 1, 2, ..., n-1]
    # But we need to know: which original element does index i correspond to?
    # The trick: elements_before_relabel[i] is still in the same position after relabel
    # Because relabel just renames them to integers in their current order
    idx_to_original = {i: elements_before_relabel[i] for i in range(n)}

    # Initialize partition counters
    partition_counts = {}
    for i in range(2 ** len(selected_elements)):
        subset = frozenset(selected_elements[j] for j in range(len(selected_elements))
                          if (i >> j) & 1)
        partition_counts[subset] = 0

    # EXACT algorithm from counting code
    class Frame:
        def __init__(self, n):
            self.next = 0
            self.span = Bitset([0], capacity=n)
            self.gens = Bitset(capacity=n)

    stack = [Frame(n)]

    while stack:
        frame = stack.pop()

        for next_elem in (next_elem for next_elem in range(frame.next, n)
                         if not next_elem in frame.span):
            # Decide no
            new_frame = deepcopy(frame)
            new_frame.next = next_elem + 1
            stack.append(new_frame)

            # Decide yes
            frame.gens.add(next_elem)
            for o in frame.span:
                frame.span.add(m[next_elem, o])

        # Span is complete - convert indices to original elements
        original_elements_in_span = frozenset(idx_to_original[i] for i in frame.span)

        # Determine which selected elements are in this span
        included = frozenset(elem for elem in selected_elements
                           if elem in original_elements_in_span)
        partition_counts[included] += 1

    return partition_counts


def format_partition_result(partition_counts):
    """
    Format the partition counts into a readable result.
    """
    result = {}

    for included_set, count in sorted(partition_counts.items(),
                                     key=lambda x: (len(x[0]), sorted(list(x[0])))):
        if len(included_set) == 0:
            key = "none"
        else:
            key = ", ".join(str(elem) for elem in sorted(list(included_set)))

        result[key] = count

    return result


try:
    # Use P for the lattice
    # Use selected_elements for selections (these are element labels, not indices)
    # Partitions meet-closed subsets based on which selected elements they contain

    partition_counts = partition_meet_closed(P, selected_elements)
    result = format_partition_result(partition_counts)

except Exception as e:
    result = {'error': str(e)}
