<script>
  import LibraryLayout from '../shared/ui/library-layout/view.svelte';
  import LibraryEntry from '../shared/ui/library-entry/view.svelte';
  import NavigationLink from '../shared/ui/navigation-link/view.svelte';
  import styles from './view.module.css';
  import { classNames } from '../shared/ui/class-names.ts';
  import { studyProgress } from '../shared/study/progress.svelte.ts';
  let { libraryDomain = 'home', view = 'explore', heroVisible = $bindable(false) } = $props();
  import { entries, resources } from './model.ts';
</script>

{#if libraryDomain === 'home'}
  <LibraryLayout
    title="DSA Study Studio"
    heading="A place to work things out."
    intro="Algorithms, proofs, and complexity. Watch an idea, follow an example, then try explaining it yourself."
    tabs={[
      { id: 'explore', label: 'Explore', href: '#/home' },
      { id: 'resources', label: 'Resources', href: '#/home/resources' },
      { id: 'author', label: 'Author’s note', href: '#/home/author' },
    ]}
    selected={view}
    idPrefix="home-tab"
    tabOrientation="vertical"
    bind:heroVisible
  >
    {#if view === 'explore'}
      {#if studyProgress.hasActivity}
        <section class={classNames(styles, 'study-resume')} aria-label="Your study progress">
          <div class={classNames(styles, 'resume-copy')}>
            <span class={classNames(styles, 'resume-eyebrow')}>Study streak</span>
            <p class={classNames(styles, 'resume-stats')}>
              <strong class={styles.scope}>{studyProgress.confidentCount}</strong> confident ·
              <strong class={styles.scope}>{studyProgress.reviewingCount}</strong> reviewing ·
              <strong class={styles.scope}>{studyProgress.notedCount}</strong> notes saved
            </p>
          </div>
          {#if studyProgress.recent}
            <div class={classNames(styles, 'resume-action')}>
              <NavigationLink href={studyProgress.recent.href} label="Continue: {studyProgress.recent.title}" primary />
            </div>
          {/if}
        </section>
      {/if}
      <ol class={classNames(styles, 'study-loop')} aria-label="Four-step study rhythm">
        <li class={styles.scope}>
          <span class={classNames(styles, 'loop-step')} aria-hidden="true">01</span>
          <strong class={styles.scope}>Mental picture</strong>
          <span class={classNames(styles, 'loop-detail')}>Ground the idea before the formula</span>
        </li>
        <li class={styles.scope}>
          <span class={classNames(styles, 'loop-step')} aria-hidden="true">02</span>
          <strong class={styles.scope}>Poke the 3D toy</strong>
          <span class={classNames(styles, 'loop-detail')}>Flip sorted vs. reverse inputs live</span>
        </li>
        <li class={styles.scope}>
          <span class={classNames(styles, 'loop-step')} aria-hidden="true">03</span>
          <strong class={styles.scope}>Trace every move</strong>
          <span class={classNames(styles, 'loop-detail')}>Step code alongside state changes</span>
        </li>
        <li class={styles.scope}>
          <span class={classNames(styles, 'loop-step')} aria-hidden="true">04</span>
          <strong class={styles.scope}>Predict &amp; check in</strong>
          <span class={classNames(styles, 'loop-detail')}>Test yourself and save notes locally</span>
        </li>
      </ol>
      <section class={classNames(styles, 'library-rows')} aria-label="Learning domains">
        {#each entries as entry, index}
          <LibraryEntry {entry} number={index + 1} />
        {/each}
      </section>
    {:else if view === 'resources'}
      <section class={classNames(styles, 'resource-directory')}>
        <h2 class={styles.scope}>Resources</h2>
        <p class={classNames(styles, 'resource-intro')}>External resources; access options vary.</p>
        {#each resources as resource}<article class={classNames(styles, 'resource-row')}>
            <div class={styles.scope}>
              <h3 class={styles.scope}>
                <a class={styles.scope} href={resource.href} target="_blank" rel="noopener noreferrer"
                  >{resource.title} ↗</a
                >
              </h3>
              <p class={styles.scope}>{resource.use}</p>
            </div>
            <div class={styles.scope}>
              <span class={styles.scope}>{resource.access}</span>
              {#if resource.details}<NavigationLink href={resource.details} label="Access details" external />{/if}
            </div>
          </article>{/each}
        <p class={classNames(styles, 'resource-note')}>
          Independent resources; no affiliation. Check each provider for current access options and terms.
        </p>
      </section>
    {:else if view === 'author'}
      <article class={classNames(styles, 'author-note')}>
        <p class={classNames(styles, 'library-label')}>From the author</p>
        <h2 class={styles.scope}>This began with frustration.</h2>
        <p class={styles.scope}>
          During my Data Structures and Algorithms class, I wanted a free, open-source place that explained things in a
          way that felt intuitive to me. I needed to see what moved, which values were being compared, and why the next
          step was valid—not just memorize a finished array or a time-complexity formula. This site grew out of that
          need.
        </p>
        <p class={styles.scope}>
          Coding agents can produce implementations quickly. That makes understanding the underlying ideas more
          important to me, not less. These algorithms are part of the machinery behind the software we use every day. We
          should be able to ask why they work, what they cost, and when a different approach would be better.
        </p>
        <p class={styles.scope}>
          There is a Chesterton’s-fence lesson here: understand what a structure is doing before tearing it down. I want
          this guide to help us inspect those fences, question them intelligently, and improve things with a reason—not
          simply accept generated code because it runs.
        </p>
        <p class={styles.scope}>
          This is meant to outlive one class. Students can fork it for their own study habits; instructors can adapt it
          for future classes; anyone can help make an explanation clearer. Learning and teaching should not require
          paying an arm and a leg. The project is MIT-licensed, so you can reuse and adapt it while retaining the
          license notice.
        </p>
        <p class={classNames(styles, 'author-signature')}>— Brandon Calderon-Morales</p>
        <nav class={styles.scope} aria-label="Help improve this guide">
          <NavigationLink
            href="https://github.com/BA-CalderonMorales/algorithm-visual-learning/blob/develop/CONTRIBUTING.md"
            label="Contribute an improvement"
            external
          />
          <NavigationLink
            href="https://github.com/BA-CalderonMorales/algorithm-visual-learning"
            label="Fork the repository"
            external
          />
          <NavigationLink
            href="https://github.com/BA-CalderonMorales/algorithm-visual-learning/blob/develop/LICENSE"
            label="Read the MIT license"
            external
          />
        </nav>
      </article>
    {/if}
  </LibraryLayout>
{/if}
