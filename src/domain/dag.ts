import type { EuclidElement } from '../data';
import {
  fail,
  ok,
  validateCatalogElements,
  validateElementId,
  validateKindFilter,
  validateSearchQuery,
  type KindFilter,
  type ValidationResult,
} from './validation';

/**
 * Validated, immutable Directed Acyclic Graph (DAG) capturing prerequisite
 * relationships across Euclid's Elements.
 */
export interface DependencyGraph {
  /** Fast lookup map from element identifier to entry record. */
  readonly nodesById: ReadonlyMap<string, EuclidElement>;
  /** Direct prerequisites for each element id (`id -> prerequisite ids`). */
  readonly prerequisites: ReadonlyMap<string, readonly string[]>;
  /** Direct dependents for each element id (`id -> dependent ids`). */
  readonly dependents: ReadonlyMap<string, readonly string[]>;
  /** Valid topological ordering where every prerequisite precedes its dependents. */
  readonly topologicalOrder: readonly string[];
  /** Longest-path depth from a root node (roots sit at layer `0`). */
  readonly depthById: ReadonlyMap<string, number>;
  /** Node IDs grouped into ordered topological layers (`layers[depth]`). */
  readonly layers: readonly (readonly string[])[];
}

/** Grouping of elements sharing the same topological depth layer. */
export interface GraphLayer {
  /** Zero-based layer depth (0 = primal roots with zero prerequisites). */
  readonly depth: number;
  /** Entries located at this depth in display order. */
  readonly elements: readonly EuclidElement[];
}

/**
 * Validates catalog entries, builds adjacency maps, executes Kahn's topological
 * sort (detecting cycles), and computes longest-path hierarchy layers.
 *
 * @param elements - Candidate catalog entries.
 * @returns Validated immutable {@link DependencyGraph} or a structured validation failure.
 */
export function buildDependencyGraph(
  elements: readonly EuclidElement[],
): ValidationResult<DependencyGraph> {
  const validated = validateCatalogElements(elements);
  if (!validated.ok) {
    return validated;
  }

  const nodesById = new Map<string, EuclidElement>();
  const prerequisites = new Map<string, readonly string[]>();
  const dependents = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  for (const element of validated.value) {
    nodesById.set(element.id, element);
    prerequisites.set(element.id, Object.freeze([...element.dependencies]));
    dependents.set(element.id, []);
    inDegree.set(element.id, element.dependencies.length);
  }

  for (const element of validated.value) {
    for (const depId of element.dependencies) {
      dependents.get(depId)!.push(element.id);
    }
  }

  const queue: string[] = [];
  for (const element of validated.value) {
    if (inDegree.get(element.id) === 0) {
      queue.push(element.id);
    }
  }

  const topologicalOrder: string[] = [];
  let cursor = 0;

  while (cursor < queue.length) {
    const currentId = queue[cursor]!;
    cursor += 1;
    topologicalOrder.push(currentId);

    for (const nextId of dependents.get(currentId)!) {
      const updated = inDegree.get(nextId)! - 1;
      inDegree.set(nextId, updated);
      if (updated === 0) {
        queue.push(nextId);
      }
    }
  }

  if (topologicalOrder.length !== validated.value.length) {
    return fail(
      'CYCLE_DETECTED',
      'Dependency graph contains a cycle and cannot be ordered topologically.',
    );
  }

  const depthById = new Map<string, number>();
  let maxDepth = 0;

  for (const id of topologicalOrder) {
    const deps = prerequisites.get(id)!;
    let depth = 0;
    for (const depId of deps) {
      depth = Math.max(depth, depthById.get(depId)! + 1);
    }
    depthById.set(id, depth);
    maxDepth = Math.max(maxDepth, depth);
  }

  const layerBuckets: string[][] = Array.from({ length: maxDepth + 1 }, () => []);
  for (const id of topologicalOrder) {
    layerBuckets[depthById.get(id)!]!.push(id);
  }

  const frozenDependents = new Map<string, readonly string[]>();
  for (const [id, list] of dependents) {
    frozenDependents.set(id, Object.freeze([...list]));
  }

  const layers =
    validated.value.length === 0
      ? Object.freeze([])
      : Object.freeze(layerBuckets.map((bucket) => Object.freeze(bucket)));

  return ok(
    Object.freeze({
      nodesById,
      prerequisites,
      dependents: frozenDependents,
      topologicalOrder: Object.freeze(topologicalOrder),
      depthById,
      layers,
    }),
  );
}

/**
 * Safely retrieves a catalog entry by ID from a {@link DependencyGraph}.
 *
 * @param graph - Validated dependency graph.
 * @param rawId - Candidate identifier.
 * @returns Found {@link EuclidElement} or a structured validation error.
 */
export function getElementById(
  graph: DependencyGraph,
  rawId: unknown,
): ValidationResult<EuclidElement> {
  const idResult = validateElementId(rawId);
  if (!idResult.ok) {
    return idResult;
  }
  const element = graph.nodesById.get(idResult.value);
  if (!element) {
    return fail('NOT_FOUND', `No catalog entry found with identifier "${idResult.value}".`);
  }
  return ok(element);
}

/**
 * Traverses all nodes reachable from `startIds` along `adjacency` and returns
 * them ordered according to `topologicalOrder`.
 */
function collectReachable(
  startIds: readonly string[],
  adjacency: ReadonlyMap<string, readonly string[]>,
  topologicalOrder: readonly string[],
): readonly string[] {
  const visited = new Set<string>();
  const stack: string[] = [...startIds];

  while (stack.length > 0) {
    const currentId = stack.pop()!;
    if (visited.has(currentId)) {
      continue;
    }
    visited.add(currentId);
    for (const neighborId of adjacency.get(currentId)!) {
      stack.push(neighborId);
    }
  }

  return Object.freeze(topologicalOrder.filter((id) => visited.has(id)));
}

/**
 * Collects all direct and transitive prerequisites (ancestors) of a node,
 * returned in canonical topological order.
 *
 * @param graph - Validated dependency graph.
 * @param rawId - Target element identifier.
 * @returns Ordered list of ancestor IDs or a validation error.
 */
export function getAncestors(
  graph: DependencyGraph,
  rawId: unknown,
): ValidationResult<readonly string[]> {
  const lookup = getElementById(graph, rawId);
  if (!lookup.ok) {
    return lookup;
  }
  return ok(
    collectReachable(
      graph.prerequisites.get(lookup.value.id)!,
      graph.prerequisites,
      graph.topologicalOrder,
    ),
  );
}

/**
 * Collects all direct and transitive dependents (descendants) of a node,
 * returned in canonical topological order.
 *
 * @param graph - Validated dependency graph.
 * @param rawId - Target element identifier.
 * @returns Ordered list of descendant IDs or a validation error.
 */
export function getDescendants(
  graph: DependencyGraph,
  rawId: unknown,
): ValidationResult<readonly string[]> {
  const lookup = getElementById(graph, rawId);
  if (!lookup.ok) {
    return lookup;
  }
  return ok(
    collectReachable(
      graph.dependents.get(lookup.value.id)!,
      graph.dependents,
      graph.topologicalOrder,
    ),
  );
}

/**
 * Groups elements into ordered topological depth layers for tree rendering.
 * Optionally restricts displayed nodes to a pre-filtered subset while preserving
 * each node's true depth in the full catalog DAG.
 *
 * @param graph - Full validated dependency graph.
 * @param allowedIds - Optional set of element IDs to include.
 * @returns Non-empty {@link GraphLayer} records ordered from depth `0` upward.
 */
export function getGraphLayers(
  graph: DependencyGraph,
  allowedIds?: ReadonlySet<string>,
): readonly GraphLayer[] {
  const result: GraphLayer[] = [];
  for (let depth = 0; depth < graph.layers.length; depth += 1) {
    const ids = graph.layers[depth]!;
    const elements: EuclidElement[] = [];
    for (const id of ids) {
      if (!allowedIds || allowedIds.has(id)) {
        elements.push(graph.nodesById.get(id)!);
      }
    }
    if (elements.length > 0) {
      result.push(Object.freeze({ depth, elements: Object.freeze(elements) }));
    }
  }
  return Object.freeze(result);
}

/**
 * Filters catalog entries safely by free-text query and {@link KindFilter}.
 * Matches case-insensitively against `id`, `code`, `title`, `statement`, and `explanation`.
 *
 * @param elements - Source entries to filter.
 * @param rawQuery - Raw user search query.
 * @param rawKindFilter - Raw category filter (`'all'` or an element kind).
 * @returns Filtered list of entries or a structured validation error.
 */
export function filterElements(
  elements: readonly EuclidElement[],
  rawQuery: unknown,
  rawKindFilter: unknown = 'all',
): ValidationResult<readonly EuclidElement[]> {
  const queryCheck = validateSearchQuery(rawQuery);
  if (!queryCheck.ok) {
    return queryCheck;
  }
  const kindCheck = validateKindFilter(rawKindFilter);
  if (!kindCheck.ok) {
    return kindCheck;
  }

  const needle = queryCheck.value.toLowerCase();
  const kind: KindFilter = kindCheck.value;

  const matched = elements.filter((element) => {
    if (kind !== 'all' && element.kind !== kind) {
      return false;
    }
    if (needle.length === 0) {
      return true;
    }
    return (
      element.id.toLowerCase().includes(needle) ||
      element.code.toLowerCase().includes(needle) ||
      element.title.toLowerCase().includes(needle) ||
      element.statement.toLowerCase().includes(needle) ||
      element.explanation.toLowerCase().includes(needle)
    );
  });

  return ok(Object.freeze(matched));
}

/** Impact analysis report when one or more axioms or propositions are disabled. */
export interface DisabledImpactReport {
  /** Validated IDs explicitly disabled by the user. */
  readonly disabledIds: ReadonlySet<string>;
  /** Downstream nodes invalidated transitively (excluding directly disabled IDs). */
  readonly brokenIds: ReadonlySet<string>;
  /** Map from each broken node ID to the disabled ancestor ID(s) responsible. */
  readonly brokenBy: ReadonlyMap<string, readonly string[]>;
  /** Count of propositions still standing intact. */
  readonly intactPropositions: number;
  /** Total propositions in the graph. */
  readonly totalPropositions: number;
}

/**
 * Computes the cascading downstream impact of disabling a set of definitions,
 * postulates, common notions, or propositions ("Break an Axiom" explorer).
 *
 * @param graph - Validated dependency graph.
 * @param rawDisabledIds - Candidate disabled element identifiers.
 * @returns Immutable {@link DisabledImpactReport}.
 */
export function computeDisabledImpact(
  graph: DependencyGraph,
  rawDisabledIds: ReadonlySet<string>,
): DisabledImpactReport {
  const disabledIds = new Set<string>();
  for (const id of rawDisabledIds) {
    if (graph.nodesById.has(id)) {
      disabledIds.add(id);
    }
  }

  const brokenBy = new Map<string, string[]>();
  const brokenIds = new Set<string>();

  for (const disabledId of disabledIds) {
    const descendants = collectReachable(
      graph.dependents.get(disabledId)!,
      graph.dependents,
      graph.topologicalOrder,
    );
    for (const descId of descendants) {
      if (disabledIds.has(descId)) continue;
      brokenIds.add(descId);
      const list = brokenBy.get(descId) ?? [];
      list.push(disabledId);
      brokenBy.set(descId, list);
    }
  }

  const frozenBrokenBy = new Map<string, readonly string[]>();
  for (const [id, causes] of brokenBy) {
    frozenBrokenBy.set(id, Object.freeze(causes));
  }

  let totalPropositions = 0;
  let intactPropositions = 0;
  for (const element of graph.nodesById.values()) {
    if (element.kind === 'proposition') {
      totalPropositions += 1;
      if (!disabledIds.has(element.id) && !brokenIds.has(element.id)) {
        intactPropositions += 1;
      }
    }
  }

  return Object.freeze({
    disabledIds,
    brokenIds,
    brokenBy: frozenBrokenBy,
    intactPropositions,
    totalPropositions,
  });
}

/**
 * Finds the shortest directed prerequisite path from `rawFromId` to `rawToId`
 * using breadth-first search (BFS) along `dependents` edges.
 *
 * @param graph - Validated dependency graph.
 * @param rawFromId - Starting ancestor entry identifier.
 * @param rawToId - Target descendant entry identifier.
 * @returns Ordered array `[fromId, ..., toId]` or a structured validation failure.
 */
export function findShortestDependencyPath(
  graph: DependencyGraph,
  rawFromId: unknown,
  rawToId: unknown,
): ValidationResult<readonly string[]> {
  const fromCheck = getElementById(graph, rawFromId);
  if (!fromCheck.ok) return fromCheck;
  const toCheck = getElementById(graph, rawToId);
  if (!toCheck.ok) return toCheck;

  const startId = fromCheck.value.id;
  const endId = toCheck.value.id;

  if (startId === endId) {
    return ok(Object.freeze([startId]));
  }

  const visited = new Set<string>([startId]);
  const parent = new Map<string, string>();
  const queue: string[] = [startId];
  let cursor = 0;

  while (cursor < queue.length) {
    const currentId = queue[cursor]!;
    cursor += 1;

    for (const nextId of graph.dependents.get(currentId)!) {
      if (visited.has(nextId)) continue;
      visited.add(nextId);
      parent.set(nextId, currentId);
      if (nextId === endId) {
        const path: string[] = [endId];
        let step = currentId;
        while (step !== startId) {
          path.push(step);
          step = parent.get(step)!;
        }
        path.push(startId);
        path.reverse();
        return ok(Object.freeze(path));
      }
      queue.push(nextId);
    }
  }

  return fail(
    'PATH_NOT_FOUND',
    `No directed dependency path exists from "${startId}" to "${endId}".`,
  );
}

/**
 * Extracts a self-contained lineage subgraph containing ONLY `rawRootId`
 * and all of its transitive prerequisites (used by "Isolate Lineage" mode).
 *
 * @param graph - Full validated dependency graph.
 * @param rawRootId - Target entry identifier whose prerequisite tree should be isolated.
 * @returns Standalone validated {@link DependencyGraph} containing only that lineage.
 */
export function buildLineageSubgraph(
  graph: DependencyGraph,
  rawRootId: unknown,
): ValidationResult<DependencyGraph> {
  const ancestorsRes = getAncestors(graph, rawRootId);
  if (!ancestorsRes.ok) return ancestorsRes;

  const rootId = (getElementById(graph, rawRootId) as { value: EuclidElement }).value.id;
  const keepIds = new Set<string>([...ancestorsRes.value, rootId]);

  const subset: EuclidElement[] = [];
  for (const id of graph.topologicalOrder) {
    if (keepIds.has(id)) {
      subset.push(graph.nodesById.get(id)!);
    }
  }
  return buildDependencyGraph(subset);
}
