import { studyProgress, type TopicStatus } from '../../study/progress.svelte.ts';

interface CheckinProps {
  topicKey: string;
  title: string;
  href: string;
  domain: string;
}

export function createViewModel(props: () => CheckinProps) {
  const key = $derived(props().topicKey);
  const status = $derived(studyProgress.statusFor(key));
  const note = $derived(studyProgress.noteFor(key));
  const hasNote = $derived(note.trim().length > 0);
  const inputId = $derived(`study-note-${key.replace(/[^a-z0-9_-]/gi, '-')}`);

  $effect(() => {
    const { topicKey, title, href, domain } = props();
    if (topicKey && title && href) {
      studyProgress.recordVisit(topicKey, title, href, domain);
    }
  });

  function toggle(next: TopicStatus) {
    studyProgress.toggleStatus(key, next);
  }

  function updateNote(event: Event) {
    const target = event.currentTarget as HTMLTextAreaElement;
    studyProgress.setNote(key, target.value);
  }

  return {
    get status() {
      return status;
    },
    get note() {
      return note;
    },
    get hasNote() {
      return hasNote;
    },
    get inputId() {
      return inputId;
    },
    toggle,
    updateNote,
  };
}
