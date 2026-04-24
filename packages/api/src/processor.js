const USER_ID = 'rajbirbiswas_05032005';
const EMAIL_ID = 'rb5641@srmist.edu.in';
const COLLEGE_ROLL_NUMBER = 'RA2311047010110';

// Single uppercase letter on each side, not a self-loop
const VALID_EDGE_RE = /^[A-Z]->[A-Z]$/;

function isValidEdge(trimmed) {
  if (!VALID_EDGE_RE.test(trimmed)) return false;
  return trimmed[0] !== trimmed[3]; // reject self-loops like A->A
}

function processData(data) {
  const invalidEntries = [];
  const duplicateEdges = [];
  const seenEdges = new Set();
  const validEdges = [];

  // 1. Validate and collect duplicates
  for (const entry of data) {
    const trimmed = typeof entry === 'string' ? entry.trim() : '';
    if (!isValidEdge(trimmed)) {
      invalidEntries.push(entry);
      continue;
    }
    if (seenEdges.has(trimmed)) {
      if (!duplicateEdges.includes(trimmed)) {
        duplicateEdges.push(trimmed);
      }
      continue;
    }
    seenEdges.add(trimmed);
    validEdges.push(trimmed);
  }

  // 2. Build adjacency list - first-encountered parent wins (multi-parent rule)
  const parentOf = {};   // child -> its single accepted parent
  const children = {};   // node -> [child, ...]

  for (const edge of validEdges) {
    const sep = edge.indexOf('->');
    const parent = edge.slice(0, sep);
    const child = edge.slice(sep + 2);

    if (parentOf[child] !== undefined) continue; // discard, child already has a parent

    parentOf[child] = parent;
    if (!children[parent]) children[parent] = [];
    children[parent].push(child);
  }

  // 3. Collect all nodes from accepted edges
  const allNodes = new Set();
  for (const [p, cs] of Object.entries(children)) {
    allNodes.add(p);
    for (const c of cs) allNodes.add(c);
  }

  // 4. Find connected components (undirected traversal)
  const visitedGlobal = new Set();

  function getComponent(start) {
    const comp = new Set();
    const stack = [start];
    while (stack.length) {
      const node = stack.pop();
      if (comp.has(node)) continue;
      comp.add(node);
      if (children[node]) for (const c of children[node]) stack.push(c);
      if (parentOf[node]) stack.push(parentOf[node]);
    }
    return comp;
  }

  const components = [];
  for (const node of allNodes) {
    if (!visitedGlobal.has(node)) {
      const comp = getComponent(node);
      for (const n of comp) visitedGlobal.add(n);
      components.push([...comp].sort()); // sorted for deterministic root selection
    }
  }

  // 5. Process each component into a hierarchy entry
  const hierarchies = [];

  for (const component of components) {
    const childSet = new Set(Object.keys(parentOf));
    const roots = component.filter(n => !childSet.has(n));

    let root;
    let hasCycle = false;

    if (roots.length === 0) {
      // Pure cycle - no node is free of a parent
      hasCycle = true;
      root = component[0]; // already sorted, so lexicographically smallest
    } else {
      root = roots.sort()[0];
      // Cycle detection via DFS (handles back-edges within rooted subtree)
      hasCycle = detectCycle(root, children, new Set());
    }

    if (hasCycle) {
      hierarchies.push({ root, tree: {}, has_cycle: true });
    } else {
      const tree = { [root]: buildTree(root, children) };
      const depth = calcDepth(root, children);
      hierarchies.push({ root, tree, depth });
    }
  }

  // 6. Summary
  const nonCyclic = hierarchies.filter(h => !h.has_cycle);
  const cyclic = hierarchies.filter(h => h.has_cycle);

  let largestTreeRoot = null;
  if (nonCyclic.length > 0) {
    nonCyclic.sort((a, b) =>
      b.depth - a.depth || a.root.localeCompare(b.root)
    );
    largestTreeRoot = nonCyclic[0].root;
  }

  return {
    user_id: USER_ID,
    email_id: EMAIL_ID,
    college_roll_number: COLLEGE_ROLL_NUMBER,
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary: {
      total_trees: nonCyclic.length,
      total_cycles: cyclic.length,
      largest_tree_root: largestTreeRoot,
    },
  };
}

function detectCycle(node, children, path) {
  if (path.has(node)) return true;
  path.add(node);
  if (children[node]) {
    for (const child of children[node]) {
      if (detectCycle(child, children, path)) return true;
    }
  }
  path.delete(node);
  return false;
}

// Returns the subtree rooted at `node` WITHOUT wrapping in { [node]: ... }
// so the caller can place it under the correct key.
function buildTree(node, children) {
  const obj = {};
  if (children[node]) {
    for (const child of children[node]) {
      obj[child] = buildTree(child, children);
    }
  }
  return obj;
}

function calcDepth(node, children) {
  if (!children[node] || children[node].length === 0) return 1;
  return 1 + Math.max(...children[node].map(c => calcDepth(c, children)));
}

module.exports = { processData };
