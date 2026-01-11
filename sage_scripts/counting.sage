# Required structure
# META: name=Counting Code
# META: description=Counts number of Saturated, Cosaturated transfer systems
# META: category= analysis
# META: returns=string


def s(P):
        P = P.relabel()
        m = P.join_matrix()

        n = len(P)
        class Frame:
                def __init__(self,n):
                        self.next = 0 
                        self.span = Bitset([0], capacity=n)
                        self.gens = Bitset(capacity=n)

        stack = [Frame(n)]
        out = 0 

        while stack:
                frame = stack.pop()

                for next in (next for next in range(frame.next, n) if not next in frame.span):
                        # next is the next node to make a decision about.
                        # First, decide no then push to stack.
                        new_frame = deepcopy(frame)
                        new_frame.next = next+1
                        stack.append(new_frame)

                        # Then, decide yes and keep processing
                        frame.gens.add(next)
                        for o in frame.span:
                                frame.span.add(m[next, o]) 
                # No more decisions, so this is a minimal generating set.
                out += 1
        return out 


try:
    # Use P for the lattice
    # Use selected_elements for selections

    # MUST set result (JSON-serializable)
    result = f"({s(P)}, {s(P.dual())})"

except Exception as e:
    result = {'error': str(e)}



    