import { Tween, prefersReducedMotion } from 'svelte/motion';
import { traceStories } from './model.ts';
import { presentStructureScene, storyBounds } from './presentation.ts';
import { explainStructure } from './structure-explanations.ts';
import { buildInsertionStory, buildSearchStory, parseKeys } from './avl-model.ts';
export function createViewModel(props) {
  let custom = $state(null);
  let input = $state('50, 30, 70, 20, 40, 60, 80, 10, 5, 35, 37');
  let key = $state('37');
  let error = $state('');
  let scroller = $state<HTMLDivElement | null>(null);
  let canPan = $state(false);
  const stories = $derived([...(traceStories[props().topic] ?? []), ...(custom ? [custom] : [])]);
  let storyIndex = $state(0);
  let index = $state(0);
  const story = $derived(stories[storyIndex] ?? stories[0]);
  const current = $derived(
    presentStructureScene(props().topic, story.scenes[Math.min(index, story.scenes.length - 1)]),
  );
  const bounds = $derived(storyBounds(story));
  const positions = new Map();
  let previousTopic = props().topic;
  $effect(() => {
    const el = scroller;
    const isGenerated = Boolean(story.generated);
    bounds.width;
    if (!el) return;
    const syncPan = (center: boolean) => {
      const overflow = el.scrollWidth - el.clientWidth;
      canPan = overflow > 6;
      if (center && isGenerated && overflow > 6) {
        el.scrollLeft = Math.round(overflow / 2);
      }
    };
    const frame = requestAnimationFrame(() => syncPan(true));
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => syncPan(false));
      observer.observe(el);
    }
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  });
  $effect(() => {
    const nextTopic = props().topic;
    if (nextTopic !== previousTopic) {
      previousTopic = nextTopic;
      custom = null;
      storyIndex = 0;
      index = 0;
      error = '';
      positions.clear();
    }
  });
  $effect(() => {
    const visible = [...current.nodes, ...(current.groups ?? [])];
    const ids = new Set(visible.map((node) => node.id));
    for (const id of positions.keys()) if (!ids.has(id)) positions.delete(id);
    for (const node of visible) {
      const target = { x: node.x, y: node.y };
      const position = positions.get(node.id);
      if (position) position.set(target, { duration: prefersReducedMotion.current ? 0 : 500 });
      else positions.set(node.id, new Tween(target));
    }
  });
  function run(mode) {
    try {
      const values = parseKeys(input);
      if (mode !== 'build' && (key.trim() === '' || parseKeys(key).length !== 1))
        throw new Error('Enter one key to insert or find.');
      const target = mode === 'build' ? null : parseKeys(key)[0];
      if (mode === 'insert' && new Set([...values, target]).size > 15)
        throw new Error('Keep the finished tree to 15 distinct keys.');
      positions.clear();
      custom =
        mode === 'search'
          ? buildSearchStory(values, target)
          : mode === 'insert'
            ? buildInsertionStory([target], {
                seed: values,
                id: 'custom-insert',
                title: `Insert ${target} into your AVL tree`,
              })
            : buildInsertionStory(values, { id: 'custom-build', title: 'Build your AVL from the list' });
      // The custom story occupies the slot after the fixed examples.
      storyIndex = (traceStories[props().topic] ?? []).length;
      index = 0;
      error = '';
    } catch (err) {
      error = err.message;
    }
  }
  return {
    get scroller() {
      return scroller;
    },
    set scroller(value) {
      scroller = value;
    },
    get canPan() {
      return canPan;
    },
    get input() {
      return input;
    },
    set input(value) {
      input = value;
    },
    get key() {
      return key;
    },
    set key(value) {
      key = value;
    },
    get error() {
      return error;
    },
    run,
    endpoint(edge) {
      const a = positions.get(edge.a.id)?.current ?? edge.a;
      const b = positions.get(edge.b.id)?.current ?? edge.b;
      const group = current.groups?.find((group) => group.id === edge.b.id);
      const halfWidth = group ? group.width / 2 : Math.max(32, edge.b.label.length * 6);
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      if (dx === 0 && dy === 0) return { x: b.x, y: b.y };
      const trim = Math.min(dx ? (halfWidth + 2) / Math.abs(dx) : Infinity, dy ? 26 / Math.abs(dy) : Infinity, 0.5);
      return { x: b.x - dx * trim, y: b.y - dy * trim };
    },
    position(node) {
      return positions.get(node.id)?.current ?? node;
    },
    checkpoint() {
      const next = story.scenes.findIndex((frame, i) => i > index && frame.checkpoint);
      index = next < 0 ? story.scenes.length - 1 : next;
    },
    get stories() {
      return stories;
    },
    get storyIndex() {
      return storyIndex;
    },
    get story() {
      return story;
    },
    get explanation() {
      return explainStructure(props().topic, story, index);
    },
    get bounds() {
      return bounds;
    },
    get current() {
      return current;
    },
    get index() {
      return index;
    },
    select(value) {
      positions.clear();
      storyIndex = Number(value);
      index = 0;
    },
    next() {
      index = Math.min(index + 1, story.scenes.length - 1);
    },
    previous() {
      index = Math.max(index - 1, 0);
    },
    restart() {
      index = 0;
    },
  };
}
