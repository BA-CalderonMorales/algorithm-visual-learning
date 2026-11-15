import { executed, explanation, variableChange } from '../shared/trace/explanation.ts';
export function explainStructureTrace(trace, index) {
  const scene = trace.scenes[index],
    previous = trace.scenes[index - 1];
  const code = executed(trace, scene),
    v = scene.variables;
  if (trace.title === 'Array insertion: indices move data.') {
    const rule =
      'Values before the insertion index stay in place; each original suffix value must survive once in the finished list.';
    if (scene.lines.includes(5))
      return explanation(
        scene,
        rule,
        `Copy slot ${v.j - 1} into slot ${v.j}. Working from the right copies each value before the next write can overwrite its original slot.`,
        'Shifting left-to-right would repeatedly copy an already overwritten value.',
        `Shift ${scene.rows[0].values[v.j]} from index ${v.j - 1} to ${v.j}`,
      );
    if (scene.lines.includes(6))
      return explanation(
        scene,
        'The original suffix is now one position to the right, in its original relative order.',
        `Slot ${v.index} is available because the suffix was moved first. Writing ${v.value} there inserts it without losing an old value.`,
      );
    if (scene.lines.includes(3))
      return explanation(
        scene,
        'The old values still occupy their original slots; the extra slot is only temporary space.',
        'The final element needs a destination before the rightward shifts begin. The placeholder reserves that logical destination.',
        'Reserving a slot is not the same as inserting at the requested position.',
      );
    return explanation(scene, rule);
  }
  if (!/^(Singly|Doubly) linked list: /.test(trace.title)) return null;
  const variant = trace.title.split(': ')[1].replace('.', '');
  const retained =
    'Retained nodes keep their data and identity. A link names a node, not a physical position in the drawing.';
  const prefix =
    variant === 'reverse'
      ? 'previous starts the reversed prefix; current starts the untouched suffix. A saved following reference keeps the next node reachable.'
      : 'The retained prefix and suffix must be reconnected; a removed node is the only one allowed to leave the logical list.';
  let action = scene.title;
  if (previous) {
    const oldLinks = new Map((previous.links ?? []).map((l) => [`${l.from}.${l.label}`, l.to]));
    const newLinks = new Map((scene.links ?? []).map((l) => [`${l.from}.${l.label}`, l.to]));
    const changes = [...new Set([...oldLinks.keys(), ...newLinks.keys()])]
      .filter((key) => (oldLinks.get(key) ?? 'None') !== (newLinks.get(key) ?? 'None'))
      .map((key) => `${key}: ${oldLinks.get(key) ?? 'None'} → ${newLinks.get(key) ?? 'None'}`);
    const delta =
      changes.slice(0, 2).join('; ') || variableChange(previous, scene, ['head', 'tail', 'current', 'previous']);
    if (delta) action += ` — ${delta}`;
  }
  if (code.includes('following = current.next'))
    return explanation(
      scene,
      retained,
      `Save ${v.following ?? 'None'} before changing a forward link. This is the route back to the unprocessed suffix.`,
      'Reading current.next after rewiring it would follow the new link, not the original successor.',
      action,
    );
  if (variant === 'reverse' && code.includes('current.next = previous'))
    return explanation(
      scene,
      prefix,
      `Point ${v.current}.next toward ${v.previous}. This extends the reversed prefix; following still identifies ${v.following}.`,
      'The overall reversed list is not ready yet. Update head only after every node has been processed.',
      action,
    );
  if (variant === 'reverse' && code.includes('previous, current ='))
    return explanation(
      scene,
      prefix,
      'Move previous to the node just reversed, and current to the saved following node. This advances the boundary between processed and untouched nodes.',
      'Advancing through the newly reversed next link would walk backward into the processed prefix.',
      action,
    );
  if (code.includes('node.next = current'))
    return explanation(
      scene,
      'The old chain still reaches its suffix; X has a safe forward destination before its predecessor changes.',
      `Set X.next to ${v.current ?? 'None'} first. Once the predecessor points to X, walking forward must still reach the old suffix.`,
      'Connecting the predecessor first and then reading its next field can make X point to itself.',
      action,
    );
  if (code.includes('previous.next = node'))
    return explanation(
      scene,
      'X.next was set before this step, so the original suffix is still reachable after X.',
      'Replace the predecessor’s old forward link with X. The saved X.next completes the path through the inserted node.',
      '',
      action,
    );
  if (code.includes('previous.next = following'))
    return explanation(
      scene,
      'The predecessor now reaches the successor directly; retained nodes remain in their previous order.',
      'Bypass the target instead of moving its data. following was saved before the update, so the suffix stays attached.',
      '',
      action,
    );
  if (code.includes('current.prev = node') || code.includes('following.prev = previous'))
    return explanation(
      scene,
      'The repaired neighbor now points back to its actual predecessor in the forward chain.',
      'A doubly linked update needs both directions. The earlier forward update alone left this backward link describing the old neighborhood.',
      'Backward traversal can still enter the removed node or skip the inserted node if this repair is omitted.',
      action,
    );
  if (code.includes('current.prev = following'))
    return explanation(
      scene,
      'For this reversed node, next and prev now point in the reversed directions.',
      'Reversal swaps this node’s logical neighbors: its original successor is now its predecessor.',
      '',
      action,
    );
  if (code.includes('tail ='))
    return explanation(
      scene,
      'tail identifies the final reachable node, or None if the list is empty.',
      'An endpoint change must update stored tail metadata too. Otherwise a later append can attach to the old endpoint.',
      '',
      action,
    );
  if (code.includes('head = node') || code.includes('head = following'))
    return explanation(
      scene,
      'head identifies the first retained node; no predecessor exists before it.',
      'An update at the front changes head itself. There is no preceding node whose next field can represent this change.',
      '',
      action,
    );
  if (code.includes('current.data == target')) {
    const active = scene.nodes?.find((n) => n.active);
    return explanation(
      scene,
      'Every earlier visited node failed the equality test; the suffix remains unchanged.',
      active
        ? `Compare ${active.id}.data (${active.value}) with ${v.target}. ${Number(active.value) === v.target ? 'Equality makes this the first matching node.' : 'They differ, so this node cannot satisfy the search.'}`
        : scene.why,
      'Compare stored data to the target; equal data does not make two node identities the same.',
      action,
    );
  }
  if (code.includes('yield current.data'))
    return explanation(
      scene,
      retained,
      'Yield the current value and pause with current preserved. The next request resumes after yield and follows next; it does not restart at head.',
      '',
      action,
    );
  if (code.includes('current.next') && (code.includes('current =') || code.includes('previous, current =')))
    return explanation(
      scene,
      retained,
      'Follow exactly one stored next reference. This changes a local cursor, not a node’s links or data.',
      'The next allocation drawn on the page is not necessarily the next logical node.',
      action,
    );
  return explanation(scene, variant === 'reverse' ? prefix : retained, scene.why, '', action);
}
