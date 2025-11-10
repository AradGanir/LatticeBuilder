/**
 * Simple ID generation utilities
 */

let nodeCounter = 1;
let edgeCounter = 1;

export const generateNodeId = (): string => {
  return `n${nodeCounter++}`;
};

export const generateEdgeId = (): string => {
  return `e${edgeCounter++}`;
};

export const resetCounters = (): void => {
  nodeCounter = 1;
  edgeCounter = 1;
};
