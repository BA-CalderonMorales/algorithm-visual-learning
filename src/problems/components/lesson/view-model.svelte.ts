import { findCatalogLesson, catalogHref } from '../../catalog/model.ts';
import { describePatternMove } from './model.ts';
import { studyProgress } from '../../../shared/study/progress.svelte.ts';
export function createViewModel(props) {
  const topicKey = $derived(`problems/${props().topic}`);
  const lesson = $derived(findCatalogLesson(props().topic));
  let step = $state(0);
  let choice = $state<number | null>(null);
  let submitted = $state(false);
  const reflection = $derived(studyProgress.noteFor(topicKey));
  const offset = $derived((lesson?.id.length ?? 0) % 3);
  const options = $derived(lesson?.options.map((_, i) => lesson.options[(i + offset) % 3]) ?? []);
  const correct = $derived(choice !== null && (choice + offset) % 3 === lesson?.answer);
  const explanation = $derived(describePatternMove(lesson, step));
  const scene = $derived(lesson?.trace[step]);
  const tabs = $derived(
    ['understand', 'play', 'practice'].map((id) => ({
      id,
      label: id === 'play' ? 'Play' : id === 'practice' ? 'Practice' : 'Understand',
      href: catalogHref(lesson, id),
    })),
  );
  return {
    get explanation() {
      return explanation;
    },
    get lesson() {
      return lesson;
    },
    get scene() {
      return scene;
    },
    get step() {
      return step;
    },
    get tabs() {
      return tabs;
    },
    get options() {
      return options;
    },
    get choice() {
      return choice;
    },
    get submitted() {
      return submitted;
    },
    get correct() {
      return correct;
    },
    get reflection() {
      return reflection;
    },
    set reflection(value) {
      studyProgress.setNote(topicKey, value);
    },
    move(delta) {
      step = Math.max(0, Math.min(lesson.trace.length - 1, step + delta));
    },
    choose(index) {
      choice = index;
      submitted = false;
    },
    check() {
      if (choice !== null) submitted = true;
    },
    retry() {
      choice = null;
      submitted = false;
    },
  };
}
