import { onMount } from 'svelte';
import { createSearchIndex, searchTopics } from './search/model.ts';
import { createCatalogViewModel } from '../algorithms/view-model.svelte.ts';
import { algorithms } from '../algorithms/model.ts';
import { algorithmLessons } from '../algorithms/lessons.ts';

import { getGrowthModel } from '../algorithms/components/growth/model.ts';
import { createRouteLoader } from './route-loader.svelte.ts';

import { studyLessons, studyDomains, lessonTabs, lessonHref } from './study-catalog.ts';
import { problems } from '../problems/model.ts';
import { findCatalogLesson, patterns } from '../problems/catalog/model.ts';
import { parseAppRoute, hrefForPage } from './routing.ts';

export function createViewModel() {
  const catalog = createCatalogViewModel();
  let domain = $state('overview');
  let topic = $state('home');
  let studyView = $state('understand');
  let homeView = $state('explore');
  let directoryView = $state('explore');
  let selectedStudyLesson = $derived(studyLessons[topic]);
  let navOpen = $state(false);
  let globalSearchOpen = $state(false);
  let globalSearchQuery = $state('');
  let globalSearchInput = $state(null);
  let activeSearchIndex = $state(0);
  let fullscreenActive = $state(false);
  let heroVisible = $state(false);
  let selectedAlgorithmId = $state('');
  let algorithmView = $state('walkthrough');
  let shellGapSequence = $state('halving');
  let selectedGrowthModel = $derived(getGrowthModel(selectedAlgorithmId, shellGapSequence));
  let implementationLanguage = $state('python-simple');
  let problemApproach = $state('brute');
  let problemLanguage = $state('python-simple');
  let problemPattern = $state('');
  let selectedAlgorithm = $derived(algorithms.find((algorithm) => algorithm.id === selectedAlgorithmId));
  let selectedLesson = $derived(algorithmLessons[selectedAlgorithmId]);
  const routes = createRouteLoader(() => ({ domain, topic, problemPattern }));

  // Build search index lazily on first search open instead of blocking initial page load.
  let searchIndexLoaded = $state(false);
  $effect(() => {
    if (globalSearchOpen) {
      searchIndexLoaded = true;
      routes.ensureFilms();
    }
  });
  const searchIndex = $derived(
    searchIndexLoaded
      ? createSearchIndex(
          algorithms,
          algorithmLessons,
          studyLessons,
          studyDomains,
          lessonTabs,
          lessonHref,
          routes.playFilms,
        )
      : [],
  );
  const searchResults = $derived(searchTopics(globalSearchQuery, searchIndex));

  let scrollFrameA = 0;
  let scrollFrameB = 0;
  const cancelReturnToTop = () => {
    cancelAnimationFrame(scrollFrameA);
    cancelAnimationFrame(scrollFrameB);
  };
  const returnToTop = () => {
    cancelReturnToTop();
    scrollFrameA = requestAnimationFrame(() => {
      scrollFrameB = requestAnimationFrame(() => window.scrollTo(0, 0));
    });
  };

  function walkthroughUrl(algorithm) {
    const publicBase = new URL(import.meta.env.BASE_URL, window.location.href);
    return new URL(`walkthroughs/${algorithm.walkthrough}`, publicBase).href;
  }

  const openPage = (nextDomain, nextTopic) => {
    domain = nextDomain;
    topic = nextTopic;
    studyView = 'understand';
    directoryView = 'explore';
    selectedAlgorithmId = '';
    catalog.query = '';
    navOpen = false;
    returnToTop();
    const route = hrefForPage(nextDomain, nextTopic);
    if (route && window.location.hash !== route) window.location.hash = route;
  };

  onMount(() => {
    const handleGlobalKeydown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        activeSearchIndex = 0;
        globalSearchOpen = true;
        requestAnimationFrame(() => globalSearchInput?.focus());
      } else if (event.key === 'Escape' && globalSearchOpen) {
        globalSearchOpen = false;
        requestAnimationFrame(() => document.querySelector('.global-search-trigger')?.focus());
      } else if (event.key === 'Tab' && globalSearchOpen) {
        const focusable = [...document.querySelectorAll('.site-search input, .site-search a[href]')];
        const first = focusable[0];
        const last = focusable.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    const syncFullscreen = () => (fullscreenActive = Boolean(document.fullscreenElement));
    window.addEventListener('keydown', handleGlobalKeydown);
    document.addEventListener('fullscreenchange', syncFullscreen);
    const applyRoute = () => {
      const parsed = parseAppRoute(window.location.hash);
      if (parsed.redirectTo) {
        history.replaceState(null, '', parsed.redirectTo);
      }
      const samePage =
        parsed.domain === 'algorithms' && parsed.topic === 'algorithm'
          ? domain === 'algorithms' && topic === 'algorithm' && selectedAlgorithmId === parsed.selectedAlgorithmId
          : domain === parsed.domain && topic === parsed.topic;
      domain = parsed.domain;
      topic = parsed.topic;
      if (parsed.homeView !== undefined) homeView = parsed.homeView;
      if (parsed.directoryView !== undefined) directoryView = parsed.directoryView;
      if (parsed.studyView !== undefined) studyView = parsed.studyView;
      if (parsed.selectedAlgorithmId !== undefined) selectedAlgorithmId = parsed.selectedAlgorithmId;
      if (parsed.algorithmView !== undefined) algorithmView = parsed.algorithmView;
      if (parsed.implementationLanguage !== undefined) implementationLanguage = parsed.implementationLanguage;
      if (parsed.problemPattern !== undefined) problemPattern = parsed.problemPattern;
      if (parsed.problemApproach !== undefined) problemApproach = parsed.problemApproach;
      if (parsed.problemLanguage !== undefined) problemLanguage = parsed.problemLanguage;
      if (parsed.domain !== 'overview') navOpen = false;
      if (!samePage) returnToTop();
    };
    applyRoute();
    window.addEventListener('hashchange', applyRoute);
    return () => {
      cancelReturnToTop();
      window.removeEventListener('hashchange', applyRoute);
      window.removeEventListener('keydown', handleGlobalKeydown);
      document.removeEventListener('fullscreenchange', syncFullscreen);
    };
  });

  function handleSearchKeydown(event) {
    if (event.key === 'ArrowDown' && searchResults.length) {
      event.preventDefault();
      activeSearchIndex = (activeSearchIndex + 1) % searchResults.length;
    } else if (event.key === 'ArrowUp' && searchResults.length) {
      event.preventDefault();
      activeSearchIndex = (activeSearchIndex - 1 + searchResults.length) % searchResults.length;
    } else if (event.key === 'Enter' && searchResults[activeSearchIndex]) {
      event.preventDefault();
      openSearchResult(searchResults[activeSearchIndex]);
    }
  }

  function openSearchResult(result) {
    globalSearchOpen = false;
    globalSearchQuery = '';
    window.location.hash = result.href;
  }

  function openSearch() {
    activeSearchIndex = 0;
    globalSearchOpen = true;
    requestAnimationFrame(() => globalSearchInput?.focus());
  }
  function closeSearchBackdrop(event) {
    if (event.target === event.currentTarget) globalSearchOpen = false;
  }
  function selectSearchResult(event, result) {
    event.preventDefault();
    openSearchResult(result);
  }
  function resetSearchSelection() {
    activeSearchIndex = 0;
  }

  function handleFrameShortcut(event) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      activeSearchIndex = 0;
      globalSearchOpen = true;
      requestAnimationFrame(() => globalSearchInput?.focus());
    }
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      // Fullscreen can be unavailable in embedded browsers; keep the page usable.
    }
  }

  const isActive = (nextDomain, nextTopic) => domain === nextDomain && topic === nextTopic;

  const pageTitle = $derived(
    domain === 'algorithms'
      ? topic === 'algorithm'
        ? (selectedAlgorithm?.name ?? 'Algorithm')
        : 'Algorithms'
      : domain === 'discrete'
        ? (selectedStudyLesson?.title ?? 'Discrete mathematics')
        : domain === 'complexity' || domain === 'structures'
          ? (selectedStudyLesson?.title ?? studyDomains[domain].title)
          : domain === 'problems'
            ? (findCatalogLesson(topic)?.title ??
              problems.find((problem) => problem.id === topic)?.title ??
              patterns.find((p) => p.id === topic)?.title ??
              'Problems')
            : 'A visual DSA study guide',
  );

  const pageKicker = $derived(
    domain === 'algorithms'
      ? 'Algorithms · interactive walkthroughs'
      : domain === 'discrete'
        ? 'Discrete math · build the reasoning'
        : domain === 'complexity'
          ? 'Complexity · analyze the resources'
          : domain === 'structures'
            ? 'Data structures · follow the layout'
            : domain === 'problems'
              ? 'Problems · recognize the pattern'
              : 'A growing companion for data structures & algorithms',
  );
  return {
    get problemPattern() {
      return problemPattern;
    },
    get problemApproach() {
      return problemApproach;
    },
    get problemLanguage() {
      return problemLanguage;
    },
    get implementationLanguage() {
      return implementationLanguage;
    },
    openSearch,
    closeSearchBackdrop,
    selectSearchResult,
    resetSearchSelection,
    get routes() {
      return routes;
    },
    get conceptVariants() {
      return routes.conceptVariants;
    },
    get conceptLegends() {
      return routes.conceptLegends;
    },
    get voiceForFilm() {
      return routes.voiceForFilm;
    },
    get playFilms() {
      return routes.playFilms ?? {};
    },
    get studyLessons() {
      return studyLessons;
    },
    get studyDomains() {
      return studyDomains;
    },
    get lessonTabs() {
      return lessonTabs;
    },
    get lessonHref() {
      return lessonHref;
    },
    get query() {
      return catalog.query;
    },
    set query(value) {
      catalog.query = value;
    },
    get sortBy() {
      return catalog.sortBy;
    },
    get sortDirection() {
      return catalog.sortDirection;
    },
    get domain() {
      return domain;
    },
    set domain(value) {
      domain = value;
    },
    get topic() {
      return topic;
    },
    set topic(value) {
      topic = value;
    },
    get studyView() {
      return studyView;
    },
    set studyView(value) {
      studyView = value;
    },
    get directoryView() {
      return directoryView;
    },
    get homeView() {
      return homeView;
    },
    set homeView(value) {
      homeView = value;
    },
    get selectedStudyLesson() {
      return selectedStudyLesson;
    },
    get navOpen() {
      return navOpen;
    },
    set navOpen(value) {
      navOpen = value;
    },
    get globalSearchOpen() {
      return globalSearchOpen;
    },
    set globalSearchOpen(value) {
      globalSearchOpen = value;
    },
    get globalSearchQuery() {
      return globalSearchQuery;
    },
    set globalSearchQuery(value) {
      globalSearchQuery = value;
    },
    get globalSearchInput() {
      return globalSearchInput;
    },
    set globalSearchInput(value) {
      globalSearchInput = value;
    },
    get activeSearchIndex() {
      return activeSearchIndex;
    },
    set activeSearchIndex(value) {
      activeSearchIndex = value;
    },
    get fullscreenActive() {
      return fullscreenActive;
    },
    set fullscreenActive(value) {
      fullscreenActive = value;
    },
    get heroVisible() {
      return heroVisible;
    },
    set heroVisible(value) {
      heroVisible = value;
    },
    get algorithmView() {
      return algorithmView;
    },
    set algorithmView(value) {
      algorithmView = value;
    },
    get shellGapSequence() {
      return shellGapSequence;
    },
    set shellGapSequence(value) {
      shellGapSequence = value;
    },
    get selectedGrowthModel() {
      return selectedGrowthModel;
    },
    get displayedAlgorithms() {
      return catalog.displayedAlgorithms;
    },
    get selectedAlgorithm() {
      return selectedAlgorithm;
    },
    get selectedLesson() {
      return selectedLesson;
    },
    get sortCatalog() {
      return catalog.sortCatalog;
    },
    get searchResults() {
      return searchResults;
    },
    get walkthroughUrl() {
      return walkthroughUrl;
    },
    get openPage() {
      return openPage;
    },
    get handleSearchKeydown() {
      return handleSearchKeydown;
    },
    get openSearchResult() {
      return openSearchResult;
    },
    get handleFrameShortcut() {
      return handleFrameShortcut;
    },
    get toggleFullscreen() {
      return toggleFullscreen;
    },
    get isActive() {
      return isActive;
    },
    get pageTitle() {
      return pageTitle;
    },
    get pageKicker() {
      return pageKicker;
    },
  };
}
