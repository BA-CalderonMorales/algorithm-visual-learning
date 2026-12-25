const STORAGE_KEY = 'dsa-study-progress-v1';

export type TopicStatus = 'reviewing' | 'confident';

export interface RecentTopic {
  key: string;
  title: string;
  href: string;
  domain: string;
}

interface StoredProgress {
  statuses: Record<string, TopicStatus>;
  notes: Record<string, string>;
  recent: RecentTopic | null;
}

function readStoredProgress(): StoredProgress {
  if (typeof window === 'undefined') return { statuses: {}, notes: {}, recent: null };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { statuses: {}, notes: {}, recent: null };
    const parsed = JSON.parse(raw);
    const statuses: Record<string, TopicStatus> = {};
    if (parsed?.statuses && typeof parsed.statuses === 'object') {
      for (const [k, v] of Object.entries(parsed.statuses)) {
        if (v === 'reviewing' || v === 'confident') statuses[k] = v;
      }
    }
    const notes: Record<string, string> = {};
    if (parsed?.notes && typeof parsed.notes === 'object') {
      for (const [k, v] of Object.entries(parsed.notes)) {
        if (typeof v === 'string' && v.trim()) notes[k] = v.slice(0, 2000);
      }
    }
    const recent =
      parsed?.recent &&
      typeof parsed.recent.key === 'string' &&
      typeof parsed.recent.title === 'string' &&
      typeof parsed.recent.href === 'string' &&
      typeof parsed.recent.domain === 'string'
        ? {
            key: parsed.recent.key,
            title: parsed.recent.title,
            href: parsed.recent.href,
            domain: parsed.recent.domain,
          }
        : null;
    return { statuses, notes, recent };
  } catch {
    return { statuses: {}, notes: {}, recent: null };
  }
}

function persistProgress(state: StoredProgress) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be unavailable or full; keep in-memory session state intact.
  }
}

function createStudyProgress() {
  const initial = readStoredProgress();
  let statuses = $state<Record<string, TopicStatus>>(initial.statuses);
  let notes = $state<Record<string, string>>(initial.notes);
  let recent = $state<RecentTopic | null>(initial.recent);

  const confidentCount = $derived(Object.values(statuses).filter((value) => value === 'confident').length);
  const reviewingCount = $derived(Object.values(statuses).filter((value) => value === 'reviewing').length);
  const notedCount = $derived(Object.keys(notes).length);
  const hasActivity = $derived(Boolean(recent || confidentCount > 0 || reviewingCount > 0 || notedCount > 0));

  function save() {
    persistProgress({ statuses, notes, recent });
  }

  function recordVisit(key: string, title: string, href: string, domain: string) {
    if (!key || !title || !href) return;
    if (recent?.key === key && recent?.href === href && recent?.title === title) return;
    recent = { key, title, href, domain };
    save();
  }

  function toggleStatus(key: string, nextStatus: TopicStatus) {
    if (!key) return;
    const current = statuses[key];
    const next = { ...statuses };
    if (current === nextStatus) {
      delete next[key];
    } else {
      next[key] = nextStatus;
      if (nextStatus === 'confident' && typeof window !== 'undefined') {
        window.dispatchEvent(new Event('dsa:study-pulse'));
      }
    }
    statuses = next;
    save();
  }

  function setNote(key: string, value: string) {
    if (!key) return;
    const trimmed = value.slice(0, 2000);
    const next = { ...notes };
    if (trimmed.trim()) next[key] = trimmed;
    else delete next[key];
    notes = next;
    save();
  }

  return {
    get statuses() {
      return statuses;
    },
    get notes() {
      return notes;
    },
    get recent() {
      return recent;
    },
    get confidentCount() {
      return confidentCount;
    },
    get reviewingCount() {
      return reviewingCount;
    },
    get notedCount() {
      return notedCount;
    },
    get hasActivity() {
      return hasActivity;
    },
    statusFor(key: string): TopicStatus | null {
      return statuses[key] ?? null;
    },
    noteFor(key: string): string {
      return notes[key] ?? '';
    },
    recordVisit,
    toggleStatus,
    setNote,
  };
}

export const studyProgress = createStudyProgress();
