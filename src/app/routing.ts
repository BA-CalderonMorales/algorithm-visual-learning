import { algorithms } from '../algorithms/model.ts';
import { studyLessons, lessonHref } from './study-catalog.ts';
import { parseProblemRoute } from '../problems/model.ts';
import { routeEnabled } from './features.ts';

export interface ParsedAppRoute {
  matched: boolean;
  redirectTo?: string;
  domain: string;
  topic: string;
  homeView?: 'explore' | 'resources' | 'author';
  directoryView?: string;
  studyView?: string;
  selectedAlgorithmId?: string;
  algorithmView?: string;
  implementationLanguage?: string;
  problemPattern?: string;
  problemApproach?: string;
  problemLanguage?: string;
}

function decodeSegment(segment: string): string | null {
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
}

export function parseAppRoute(
  hash: string,
  { enabled = routeEnabled }: { enabled?: (href: string) => boolean } = {},
): ParsedAppRoute {
  if (!enabled(hash)) {
    return { matched: false, redirectTo: '#/home', domain: 'overview', topic: 'home', homeView: 'explore' };
  }

  const problemRoute = parseProblemRoute(hash);
  if (problemRoute) {
    return {
      matched: true,
      domain: 'problems',
      topic: problemRoute.topic,
      problemPattern: problemRoute.pattern ?? (problemRoute.topic === 'index' ? '' : 'two-pointers'),
      studyView: problemRoute.view,
      problemApproach: problemRoute.approach ?? 'brute',
      problemLanguage: problemRoute.language ?? 'python-simple',
      directoryView: problemRoute.directoryView,
      selectedAlgorithmId: '',
    };
  }

  const directoryRoute = hash.match(/^#\/(algorithms\/sorting|discrete|complexity|structures)(?:\/(connections))?$/);
  if (directoryRoute) {
    const domain = directoryRoute[1] === 'algorithms/sorting' ? 'algorithms' : directoryRoute[1];
    return {
      matched: true,
      domain,
      topic: domain === 'algorithms' ? 'catalog' : 'index',
      directoryView: directoryRoute[2] || 'explore',
      selectedAlgorithmId: '',
    };
  }

  const algorithmRoute = hash.match(
    /^#\/algorithms\/([^/]+)\/(understand|play|walkthrough|practice|complexity|growth|python(?:\/(?:simple|typed))?|javascript|typescript)$/,
  );
  if (algorithmRoute) {
    const id = decodeSegment(algorithmRoute[1]);
    const algorithm = id ? algorithms.find((entry) => entry.id === id) : undefined;
    if (algorithm) {
      const view = algorithmRoute[2];
      return {
        matched: true,
        domain: 'algorithms',
        topic: 'algorithm',
        selectedAlgorithmId: algorithm.id,
        algorithmView: ['understand', 'play', 'walkthrough', 'practice', 'complexity', 'growth'].includes(view)
          ? view
          : 'implementation',
        implementationLanguage:
          view === 'javascript' || view === 'typescript'
            ? view
            : view === 'python/typed'
              ? 'python-typed'
              : 'python-simple',
      };
    }
  }

  const studyRoute = hash.match(
    /^#\/(discrete|complexity|structures)\/([^/]+)(?:\/(understand|visualize|examples|practice))?$/,
  );
  if (studyRoute) {
    const slug = decodeSegment(studyRoute[2]);
    const lesson = slug
      ? Object.values(studyLessons).find((entry) => entry.domain === studyRoute[1] && entry.slug === slug)
      : undefined;
    if (lesson) {
      return {
        matched: true,
        domain: lesson.domain,
        topic: lesson.id,
        studyView: studyRoute[3] || 'understand',
        selectedAlgorithmId: '',
      };
    }
  }

  if (hash === '' || hash === '#' || hash === '#/' || hash === '#/home') {
    return { matched: true, domain: 'overview', topic: 'home', homeView: 'explore', selectedAlgorithmId: '' };
  }
  if (hash === '#/home/resources') {
    return { matched: true, domain: 'overview', topic: 'home', homeView: 'resources', selectedAlgorithmId: '' };
  }
  if (hash === '#/home/author') {
    return { matched: true, domain: 'overview', topic: 'home', homeView: 'author', selectedAlgorithmId: '' };
  }

  return { matched: false, domain: 'overview', topic: 'home', homeView: 'explore', selectedAlgorithmId: '' };
}

export function hrefForPage(domain: string, topic: string): string | null {
  if (domain === 'overview' && topic === 'home') return '#/home';
  if (domain === 'algorithms' && topic === 'catalog') return '#/algorithms/sorting';
  if ((domain === 'discrete' || domain === 'complexity' || domain === 'structures') && topic === 'index') {
    return `#/${domain}`;
  }
  if (domain === 'problems' && topic === 'index') return '#/problems';
  const lesson = studyLessons[topic as keyof typeof studyLessons];
  if (lesson && lesson.domain === domain) return lessonHref(lesson);
  if (domain === 'algorithms' && algorithms.some((entry) => entry.id === topic)) {
    return `#/algorithms/${topic}/understand`;
  }
  return null;
}
