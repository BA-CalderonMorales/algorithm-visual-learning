export const traversalReasons = {
  'depth-first-search': {
    fundamentals: [
      'Entering B does not finish A: A still has another branch to explore. Its suspended call frame remembers where execution must resume after B returns.',
      'D has no unfinished deeper branch, so its call can return to B. The call stack restores B’s context rather than restarting traversal at the root.',
      'Only after B’s whole subtree returns can A continue into C. Visiting on entry therefore yields A, B, D, C in this example.',
    ],
    'return-values': [
      'An empty subtree contributes no nodes. Returning zero gives the parent a complete numeric result instead of forcing a separate missing-child calculation.',
      'A leaf contributes itself and has two empty subtrees. Applying the same node-count contract gives 1+0+0 without a special leaf formula.',
      'Both child counts are complete before the parent combines them. Adding one counts the root, while the two disjoint child subtrees supply the other nodes.',
    ],
    'maximum-depth-of-binary-tree': [
      'This lesson counts depth in nodes, so an empty subtree contributes zero. That base value makes a leaf return one when both children are empty.',
      'Each child first returns its completed depth. Its parent can then add itself to the longest available downward continuation.',
      'One downward path can choose only one child branch. Taking max selects that longer branch; summing both would measure a branching structure rather than depth.',
    ],
    'path-sum': [
      'The path has already used value 4, so its descendants must supply 7−4=3. Passing the remainder keeps each call’s target tied to its own ancestor path.',
      'The leaf contributes the remaining 3, leaving zero at a permitted endpoint. Zero at an internal node alone would not prove a root-to-leaf solution.',
      'A complete root-to-leaf path has exhausted the target exactly. Returning true communicates that completed witness to the waiting ancestors.',
    ],
    'passing-values-down-and-helper-functions': [
      'No ancestors precede the root, so inherited context begins at zero. Adding the root’s value creates the context its children should receive.',
      'The left call extends the inherited root total using only its own value. This state belongs to that path and must not replace the root’s context.',
      'The right sibling shares the root but not the left child. It must receive the same parent total 5, or its path would incorrectly include another branch.',
    ],
    'validate-binary-search-tree': [
      'The root has no ancestor restrictions. Begin with unbounded limits and tighten them only as left or right decisions introduce constraints.',
      'Entering the right subtree requires every descendant to exceed 10, not just its immediate root 15. Carry that lower bound into deeper calls.',
      '8 satisfies its local relation to 15 but violates the inherited bound from 10. Rejecting it catches the deeper violation that parent-only comparisons miss.',
    ],
    'calculate-tilt': [
      'A parent’s tilt depends on entire child-subtree sums. Finish those sums first; each leaf returns its own value and has zero tilt because both children are empty.',
      'The two completed child sums are 2 and 7, so their imbalance is |2−7|. Heights would describe shape and cannot measure this value imbalance.',
      'Return 13 so an ancestor can include this subtree’s values. Keep tilt 5 in the separate accumulator, because it answers a different question than subtree sum.',
    ],
    'diameter-of-a-binary-tree': [
      'With child heights measured in nodes, a missing child contributes zero and a leaf contributes one. This convention makes adding two child heights count edges through their parent.',
      'A path through R may join one downward arm from each child. Their heights add to the number of edges in that complete cross-subtree path.',
      'An ancestor can attach to only one arm through R. Return one plus the larger child height, while retaining the two-arm candidate in the separate diameter answer.',
    ],
    'path-sum-ii': [
      'The path buffer begins with the root because every candidate is root-to-leaf. Descendants will append to this shared prefix during their own calls.',
      'The leaf completes a path with the target sum. Save a copy now, because the working buffer will be changed when exploration backs up.',
      '3 belongs only to the completed left branch. Removing it restores the parent prefix so exploring sibling 4 does not invent a path through both siblings.',
    ],
    'longest-univalue-path': [
      'A leaf has no edge below it, so its extendable downward chain has length zero. Its parent may add an edge only if their values match.',
      'A matching child edge can extend that child’s chain by one. A different-valued edge breaks the equal-value requirement and cannot contribute to that arm.',
      'The full path may join both matching arms through the root. Only one arm can be extended by an ancestor, so the return value differs from the global best.',
    ],
    'graphs-overview': [
      'Mark A before following its edges. A later back edge can then recognize that A is already in progress or explored instead of recursing into it again.',
      'DFS continues through an unvisited neighbor before trying the caller’s next neighbor. Saved call frames preserve the remaining edges to inspect on return.',
      'Reentering A would repeat work and could loop around the cycle forever. Its visited mark permits skipping this edge while still finishing the current vertex’s other edges.',
    ],
    'adjacency-list': [
      'Store exactly the vertices reachable by one edge from A. Traversal can then enumerate legal moves directly without checking every possible vertex pair.',
      'An undirected edge permits travel in either direction. Recording both adjacency entries makes that symmetry available regardless of which endpoint traversal reaches first.',
      'There is storage for each vertex plus its neighbor entries. An undirected edge contributes two entries, which still totals O(V+E) space and scan work.',
    ],
    'copy-graph': [
      'Create and record A’s clone before visiting its neighbors. If recursion returns to A through a cycle, the mapping must already supply the same clone.',
      'B is not copied yet, so allocate its clone once and record it before exploring farther. All later references to original B must reuse this object.',
      'Original A already has a clone in the map. Reuse it to close the cloned cycle; allocating another A would duplicate a vertex and distort graph identity.',
    ],
    'graph-valid-tree': [
      'An undirected tree with V vertices needs V−1 edges. This count is necessary, but alone cannot rule out a disconnected graph containing a cycle.',
      'Reaching all vertices establishes connectivity. Together with the V−1 edge count, it leaves no extra edge that could create an undirected cycle.',
      'The graph satisfies both connectivity and the required edge count. Either condition on its own would leave a possible invalid graph unexcluded.',
    ],
    'flood-fill': [
      'The component is defined by the starting cell’s original color. Save it before recoloring, or later neighbor checks could compare against a changed value.',
      'Follow only four-direction neighbors with that original color. Recoloring or marking on discovery prevents the same connected cell from being expanded repeatedly.',
      'The cell with color 2 does not match the component’s original color 1. Leaving it unchanged preserves the exact boundary of the requested fill.',
    ],
    'number-of-islands': [
      'One unvisited land cell starts one island count. Traverse its entire connected land component now so none of its other cells can start a second count.',
      'This land cell was not reached by the previous traversal. It therefore belongs to a different component and begins another island.',
      'All land cells have been assigned to one of two traversals. Water blocks a connecting path, so those components remain separate islands.',
    ],
    'surrounded-regions': [
      'Only an open path to a boundary can protect an O from being surrounded. Search from boundary O cells first to identify all such protected components.',
      'The center was not reached from any boundary seed. Therefore no all-open path connects it to the outside, which is the condition for being enclosed.',
      'Only unprotected open cells are surrounded and may flip. Preserving every boundary-reachable O prevents erasing a component that remains connected to the outside.',
    ],
    'pacific-atlantic-water-flow': [
      'Work backward from the ocean: a neighbor of equal or greater height could flow downhill into the current cell. Reversing the relation discovers every cell able to reach this ocean.',
      'The Atlantic has different boundary seeds, so compute its reachability independently. Reusing Pacific marks would confuse reaching one ocean with reaching both.',
      'Membership in both sets proves a downhill route to each ocean. The routes need not be the same; their common starting cell is what the intersection certifies.',
    ],
  },
  'breadth-first-search': {
    'level-order-sum': [
      'Freeze the queue length before adding children. That many nodes belong to the current level; using a growing length would pull next-level nodes into this sum.',
      'After processing the one root node, its children wait together for the next round. The completed root sum is kept separate from their values.',
      'The next round processes both waiting children and sums 2+7. Saving one total per frozen round produces a result indexed by tree depth.',
    ],
    'rightmost-node': [
      'The root is the only node at depth zero, so it is automatically the last node at that level and visible from the right.',
      'FIFO traversal with left children enqueued first visits this level left-to-right. Its last processed node is therefore the visible rightmost node 3.',
      'Visibility depends on depth order, not on always following right-child links. At this deeper level, 4 is the only node present and is visible despite coming from the left subtree.',
    ],
    'zigzag-level-order': [
      'First collect the complete root level using ordinary BFS. Output direction changes only how a level is presented, not which nodes belong to it.',
      'Reverse this collected level to show the alternate direction. Keep the queue’s normal child-discovery order so the next level still has the correct membership.',
      'The direction alternates back for the third level. Reversing output lists rather than traversal links keeps level boundaries and sibling discovery consistent.',
    ],
    'maximum-width-of-binary-tree': [
      'A conceptual complete-tree index tracks where nodes would sit even when some are missing. Start from one root position before deriving child positions.',
      'Positions 2p and 2p+1 distinguish left and right slots. Subtracting the first level position before generating children controls index growth without changing gaps.',
      'Width measures the span between existing endpoints, including missing interior slots. Last−first+1 therefore gives 3−0+1=4, rather than just counting two nodes.',
    ],
    'graphs-overview': [
      'The source needs zero edges to reach itself. Place it in the FIFO queue so its one-edge neighbors are discovered before any farther frontier.',
      'Each neighbor is one edge beyond the current distance. Mark it when enqueued, because another current-level vertex could otherwise enqueue the same neighbor again.',
      'FIFO processes every shorter-distance frontier first, so the first discovery already gives the minimum edge count. An equal-length route cannot improve that distance.',
    ],
    'minimum-knight-moves': [
      'The starting coordinate needs zero moves. Marking it immediately prevents a later knight cycle from putting it back into the search frontier.',
      'Only the eight knight offsets define legal one-move neighbors. Enqueueing those positions constructs the complete frontier for distance one.',
      'BFS explores all shorter distances before longer ones. Reaching the target in the first frontier proves that one move is sufficient and no zero-move route exists.',
    ],
    'rotting-oranges': [
      'Every initially rotten orange spreads from minute zero. Enqueue them together so the traversal measures time from the nearest source rather than completing separate outbreaks in sequence.',
      'An orange adjacent to the current frontier is infected at the next minute. Mark it immediately so two rotten neighbors cannot enqueue or count it twice.',
      'The next frontier spreads one additional step, producing minute two. A fresh orange never reached by any frontier cannot rot, so leftover freshness means failure.',
    ],
    '01-matrix': [
      'Each zero is already at distance zero from a zero. Starting from all of them together lets one BFS compete outward from every nearest possible source.',
      'An undiscovered neighbor is one edge beyond the current frontier. Its first assignment is shortest because all smaller distances were processed earlier.',
      'The final cell is two moves from its nearest zero. Combining all sources in one queue prevents a later, farther source from overwriting that shortest distance.',
    ],
    'bus-routes': [
      'Boarding one route makes all its stops reachable for the same one-bus cost. Count a boarding rather than charging separately for each stop passed.',
      'The shared stop allows boarding a different route, which increases the bus count by one. Expand that new route once to avoid repeating all its stops from other transfers.',
      'The target is first reached in the two-boarding frontier. An earlier frontier would have used fewer buses, so BFS establishes the minimum number of boardings.',
    ],
  },
  graphs: {
    'course-schedule': [
      'A has no remaining unmet prerequisites, so completing it is legal now. Courses with positive indegree must wait for their prerequisite edges to be removed.',
      'Finishing A removes its outgoing prerequisite edge to B. B reaches zero indegree only after that requirement is satisfied, so it can now enter the ready queue.',
      'Every course was removed through a legal zero-indegree choice. A remaining prerequisite cycle would leave some courses permanently blocked instead.',
    ],
    'course-schedule-ii': [
      'Both ready courses have no unmet prerequisites. Either may be emitted first without violating a dependency, even if their orders differ.',
      'C cannot be released after only one prerequisite finishes. Removing both incoming requirements brings its indegree to zero and makes it ready.',
      'Emitting C now places it after every prerequisite. If a cycle prevents emitting all courses, the partial sequence is not a complete valid schedule.',
    ],
    'shortest-path-algorithms': [
      'The direct route to B is merely the best route known so far. A later path through another vertex may be cheaper, so discovery alone does not settle its distance.',
      'The route through C costs less than B’s current value 5. Relaxing replaces that estimate with 2 while keeping worse alternatives from overwriting it.',
      'B now has the smallest unsettled distance. Nonnegative edge weights ensure that extending any later route cannot reduce it, making this settlement safe.',
    ],
    'network-delay-time': [
      'The source receives the signal at time zero. Its outgoing travel times provide initial arrival estimates, which may still improve through other routes.',
      'Once B has the smallest unsettled arrival time, its nonnegative outgoing edge extends that settled route to C. Add the travel time to B’s arrival time.',
      'The whole network is informed only when its latest reachable node receives the signal. Take the greatest shortest arrival time; any unreachable node prevents complete delivery.',
    ],
    'cheapest-flights-within-k-stops': [
      'An intermediate stop lies between two flights. Allowing zero stops therefore permits exactly one flight edge, not an arbitrary chain of cheap connections.',
      'This round may read only previous-layer distances. Reusing newly discovered B immediately would take a second edge while pretending to stay within the one-edge allowance.',
      'Under the one-edge limit, the direct cost 9 is the legal answer. A second round is needed before the two-edge route of cost 4 becomes eligible.',
    ],
    'path-with-minimum-effort': [
      'No edge has been crossed at the starting cell, so the greatest edge difficulty seen is zero. Future extensions update that maximum.',
      'The first height difference is 1. The route’s worst edge is therefore max(0,1), establishing effort 1 for this path.',
      'The next edge has difference 2, larger than the previous worst 1. Taking max preserves the bottleneck objective; adding would answer a different path-cost question.',
    ],
    'find-city-with-fewest-reachable': [
      'Count only shortest routes within the threshold. C’s distance 4 exceeds it, so being connected to C at all is insufficient to count it.',
      'Both other cities lie within B’s distance limit. Count those destinations and exclude the starting city, whose self-distance would otherwise inflate every count.',
      'A and C have equal minimum counts. Apply the specified greatest-index tie rule only after comparing reachability counts, which selects C here.',
    ],
  },
};
