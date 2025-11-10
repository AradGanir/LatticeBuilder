# META: name=Count Meet-Closed Sets
# META: description=Counts all meet-closed subsets that can be formed from selected elements
# META: category=analysis
# META: returns=dict

try:
    if not selected_elements or len(selected_elements) == 0:
        result = {'error': 'Please select at least one element'}
    else:
        # Convert selected elements to poset elements
        selected = [P(elem) for elem in selected_elements]

        # Generate all possible subsets
        from itertools import combinations

        # Start with empty set (vacuously meet-closed)
        meet_closed_count = 1
        meet_closed_sets = [[]]

        # Check all non-empty subsets
        for r in range(1, len(selected) + 1):
            for subset in combinations(selected, r):
                # Check if this subset is meet-closed
                is_meet_closed = True
                subset_list = list(subset)

                # Check all pairs in the subset
                for i in range(len(subset_list)):
                    for j in range(i, len(subset_list)):
                        a = subset_list[i]
                        b = subset_list[j]

                        # Compute meet in the poset
                        try:
                            meet_ab = P.meet([a, b])

                            # Check if meet is in the current subset
                            if meet_ab not in subset_list:
                                is_meet_closed = False
                                break
                        except:
                            # Meet doesn't exist in poset
                            is_meet_closed = False
                            break

                    if not is_meet_closed:
                        break

                if is_meet_closed:
                    meet_closed_count += 1
                    meet_closed_sets.append(sorted([str(x) for x in subset]))

        # Sort sets by size then lexicographically
        meet_closed_sets.sort(key=lambda s: (len(s), s))

        result = {
            'count': meet_closed_count,
            'total_possible_subsets': 2**len(selected),
            'selected_elements': sorted(selected_elements),
            'meet_closed_sets': meet_closed_sets,
            'message': f'Found {meet_closed_count} meet-closed subsets from {len(selected)} selected elements (including empty set)'
        }

except Exception as e:
    result = {'error': str(e)}
