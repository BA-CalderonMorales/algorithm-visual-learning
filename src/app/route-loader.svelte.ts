type RouteLocation = {
  domain: string;
  topic: string;
  problemPattern: string;
};

const emptyVoice = () => null;

export function createRouteLoader(location: () => RouteLocation) {
  let AlgorithmLesson = $state(null);
  let StudyLesson = $state(null);
  let Problems = $state(null);
  let ProblemLesson = $state(null);
  let CatalogProblemLesson = $state(null);

  let playFilms = $state<Record<string, any> | null>(null);
  let conceptVariants = $state<Record<string, any>>({});
  let conceptLegends = $state<Record<string, any>>({});
  let voiceForFilm = $state<(film: any) => any>(emptyVoice);
  let codeLabs = $state<Record<string, any> | null>(null);

  const pending = new Set<string>();

  function loadOnce(key: string, loader: () => Promise<void>) {
    if (pending.has(key)) return;
    pending.add(key);
    void loader().catch(() => {
      pending.delete(key);
    });
  }

  function ensureFilms() {
    if (playFilms) return;
    loadOnce('films', async () => {
      const [catalog, voice] = await Promise.all([import('./film-catalog.ts'), import('../algorithms/play/voice.ts')]);
      playFilms = catalog.playFilms;
      conceptVariants = catalog.conceptVariants;
      conceptLegends = catalog.conceptLegends;
      voiceForFilm = voice.voiceForFilm;
    });
  }

  function ensureCodeLabs() {
    if (codeLabs) return;
    loadOnce('code-labs', async () => {
      const mod = await import('./code-labs.ts');
      codeLabs = mod.codeLabs;
    });
  }

  $effect(() => {
    const { domain, topic, problemPattern } = location();
    if (domain === 'algorithms' && topic === 'algorithm') {
      ensureFilms();
      if (!AlgorithmLesson) {
        loadOnce('algorithm-lesson', async () => {
          AlgorithmLesson = (await import('../algorithms/components/lesson/view.svelte')).default;
        });
      }
    } else if (domain === 'problems') {
      if (topic === 'index' || topic === problemPattern) {
        if (!Problems) loadOnce('problems', async () => (Problems = (await import('../problems/view.svelte')).default));
      } else if (topic.includes(':')) {
        if (!CatalogProblemLesson) {
          loadOnce('catalog-problem', async () => {
            CatalogProblemLesson = (await import('../problems/components/lesson/view.svelte')).default;
          });
        }
      } else if (!ProblemLesson) {
        loadOnce('problem-lesson', async () => {
          ProblemLesson = (await import('../problems/two-pointers/view.svelte')).default;
        });
      }
    } else if ((domain === 'discrete' || domain === 'complexity' || domain === 'structures') && topic !== 'index') {
      ensureFilms();
      ensureCodeLabs();
      if (!StudyLesson) {
        loadOnce('study-lesson', async () => {
          StudyLesson = (await import('../shared/ui/study-lesson/view.svelte')).default;
        });
      }
    }
  });

  return {
    get AlgorithmLesson() {
      return AlgorithmLesson;
    },
    get StudyLesson() {
      return StudyLesson;
    },
    get Problems() {
      return Problems;
    },
    get ProblemLesson() {
      return ProblemLesson;
    },
    get CatalogProblemLesson() {
      return CatalogProblemLesson;
    },
    get playFilms() {
      return playFilms;
    },
    get conceptVariants() {
      return conceptVariants;
    },
    get conceptLegends() {
      return conceptLegends;
    },
    get voiceForFilm() {
      return voiceForFilm;
    },
    get codeLabs() {
      return codeLabs;
    },
    ensureFilms,
  };
}
