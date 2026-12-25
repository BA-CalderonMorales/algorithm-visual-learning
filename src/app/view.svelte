<script>
  import IntroHeading from '../shared/ui/intro-heading/view.svelte';
  import styles from './view.module.css';
  import { classNames } from '../shared/ui/class-names.ts';
  import Search from './components/search/view.svelte';
  import Footer from './components/footer/view.svelte';
  import Header from './components/header/view.svelte';
  import Navigation from './components/navigation/view.svelte';
  import ReadingNavigation from './components/reading-navigation/view.svelte';
  import AmbientScene from './components/ambient-scene/view.svelte';
  import StudyLibrary from '../explore/view.svelte';
  import Catalog from '../algorithms/view.svelte';
  import TopicDirectory from '../shared/ui/topic-directory/view.svelte';

  import { createViewModel } from './view-model.svelte.ts';
  const vm = createViewModel();
</script>

<svelte:head>
  <title>{vm.pageTitle} · DSA Study Studio</title>
  <meta
    class={styles.scope}
    name="description"
    content="A visual, step-by-step study guide for algorithms, discrete mathematics, and time and space complexity."
  />
</svelte:head>

<AmbientScene domain={vm.domain} topic={vm.topic} />

<div class={classNames(styles, 'app-frame')}>
  {#if vm.navOpen}<button
      class={classNames(styles, 'nav-scrim')}
      aria-label="Close navigation"
      onclick={() => (vm.navOpen = false)}
    ></button>{/if}
  <Navigation {vm} />

  <div class={classNames(styles, 'content-column')} inert={vm.navOpen}>
    <Header {vm} />

    <main
      class={classNames(styles, 'page-content', {
        'wide-algorithm-page': vm.domain === 'algorithms' && vm.topic === 'algorithm',
      })}
    >
      {#if vm.domain === 'overview'}
        <StudyLibrary libraryDomain="home" view={vm.homeView} bind:heroVisible={vm.heroVisible} />
      {:else if vm.domain === 'algorithms' && vm.topic === 'catalog'}
        <Catalog {vm} />
      {:else if vm.domain === 'algorithms' && vm.topic === 'algorithm' && vm.selectedAlgorithm}
        {#if vm.routes.AlgorithmLesson && vm.routes.playFilms}<vm.routes.AlgorithmLesson {vm} />{/if}
      {:else if vm.domain === 'problems'}
        {#if vm.topic === 'index' || vm.topic === vm.problemPattern}
          {#if vm.routes.Problems}<vm.routes.Problems
              view={vm.directoryView}
              patternId={vm.topic === 'index' ? '' : vm.problemPattern}
              bind:heroVisible={vm.heroVisible}
            />{/if}
        {:else if vm.topic.includes(':')}
          {#if vm.routes.CatalogProblemLesson}{#key vm.topic}<vm.routes.CatalogProblemLesson
                topic={vm.topic}
                view={vm.studyView}
                bind:heroVisible={vm.heroVisible}
              />{/key}{/if}
        {:else if vm.routes.ProblemLesson}
          {#key vm.topic}<vm.routes.ProblemLesson
              id={vm.topic}
              view={vm.studyView}
              approach={vm.problemApproach}
              language={vm.problemLanguage}
              bind:heroVisible={vm.heroVisible}
            />{/key}
        {/if}
      {:else if (vm.domain === 'discrete' || vm.domain === 'complexity' || vm.domain === 'structures') && vm.topic === 'index'}
        <TopicDirectory
          domain={vm.domain}
          view={vm.directoryView}
          collection={vm.studyDomains[vm.domain]}
          lessons={vm.studyLessons}
          bind:heroVisible={vm.heroVisible}
        />
      {:else if (vm.domain === 'discrete' || vm.domain === 'complexity' || vm.domain === 'structures') && vm.selectedStudyLesson}
        <IntroHeading title={vm.selectedStudyLesson.title} bind:visible={vm.heroVisible}>
          <section class={classNames(styles, 'page-hero compact-hero study-page-heading')}>
            <a class={classNames(styles, 'study-back')} href="#/{vm.domain}">← {vm.studyDomains[vm.domain].title}</a>
            <h1 class={styles.scope}>{vm.selectedStudyLesson.title}</h1>
            <p class={classNames(styles, 'intro')}>{vm.selectedStudyLesson.intro}</p>
          </section>
        </IntroHeading>
        {#if vm.routes.StudyLesson && vm.routes.codeLabs && vm.routes.playFilms}{#key vm.selectedStudyLesson.id}<vm.routes.StudyLesson
              lesson={vm.selectedStudyLesson}
              lab={vm.routes.codeLabs[vm.selectedStudyLesson.id]}
              view={vm.studyView}
              film={vm.routes.playFilms[vm.selectedStudyLesson.id]}
              variants={vm.conceptVariants[vm.selectedStudyLesson.id]}
              legend={vm.conceptLegends[vm.selectedStudyLesson.id]}
            />{/key}{/if}
      {/if}
      <ReadingNavigation {vm} />
    </main>
    <Footer {vm} />
  </div>
</div>

<Search {vm} />
