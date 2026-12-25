<script>
  import styles from './view.module.css';
  import { classNames } from '../../shared/ui/class-names.ts';
  import IntroHeading from '../../shared/ui/intro-heading/view.svelte';
  import TabWorkspace from '../../shared/ui/tab-workspace/view.svelte';
  import LessonStepper from '../../shared/ui/lesson-stepper/view.svelte';
  import StudyCheckin from '../../shared/ui/study-checkin/view.svelte';
  import FundamentalsBrief from '../../shared/ui/fundamentals-brief/view.svelte';
  import IntuitionStage from '../../shared/ui/intuition-stage/view.svelte';
  import Player from '../../shared/playback/player/view.svelte';
  import { createViewModel } from './view-model.svelte.ts';
  import { pointerLegends, describeScene } from './story.ts';
  import { renderPointers } from './renderer.ts';
  import Implementations from './implementations/view.svelte';
  import NavigationLink from '../../shared/ui/navigation-link/view.svelte';
  import ReasoningDisclosure from '../../shared/ui/reasoning-disclosure/view.svelte';
  let {
    id,
    view = 'understand',
    approach = 'brute',
    language = 'python-simple',
    heroVisible = $bindable(false),
  } = $props();
  const vm = createViewModel(() => ({ id, view }));
</script>

{#if vm.lesson}
  <IntroHeading title={vm.lesson.title} bind:visible={heroVisible}>
    <header class={classNames(styles, 'problem-heading')}>
      <a class={styles.scope} href="#/problems/two-pointers">← Two Pointers</a>
      <h1 class={styles.scope}>{vm.lesson.title}</h1>
      <p class={styles.scope}>{vm.lesson.idea}</p>
    </header>
  </IntroHeading>
  <div class={classNames(styles, 'problem-workspace')}>
    <LessonStepper tabs={vm.tabs} selected={view} label="{vm.lesson.title} study steps" />
    <TabWorkspace
      tabs={vm.tabs}
      selected={view}
      label="{vm.lesson.title} views"
      idPrefix="problem-tab"
      controls="problem-panel"
    >
      <div
        class={classNames(styles, 'problem-panel', { 'implementation-panel': view === 'implementations' })}
        role="tabpanel"
        id="problem-panel"
        aria-labelledby="problem-tab-{view}"
        tabindex="0"
        bind:this={vm.scroll}
      >
        {#if view === 'implementations'}
          <Implementations {id} {approach} {language} title={vm.lesson.title} />
        {:else if view === 'play'}
          <Player
            film={vm.variants[0].film}
            variants={vm.variants}
            legend={pointerLegends[id]}
            renderer={renderPointers}
            sceneDescription={describeScene}
            lessonPlayer
          />
        {:else if view === 'understand'}
          <section class={classNames(styles, 'reasoning')}>
            <h2 class={styles.scope}>{vm.lesson.question}</h2>
            <p class={classNames(styles, 'task')}>{vm.lesson.task}</p>
            <FundamentalsBrief domain="problems" topic={id} />
            <IntuitionStage domain="problems" topic={id} />
            <div class={classNames(styles, 'anchor')}>{vm.lesson.anchor}</div>
            <ol class={classNames(styles, 'flow')}>
              {#each vm.lesson.steps as step, index}<li class={styles.scope}>
                  <span class={styles.scope}>0{index + 1}</span>
                  <div class={styles.scope}>
                    <h3 class={styles.scope}>{step.title}</h3>
                    <p class={styles.scope}>{step.body}</p>
                  </div>
                </li>{/each}
            </ol>
            <dl class={classNames(styles, 'notes')}>
              <div class={styles.scope}>
                <dt class={styles.scope}>Before starting</dt>
                <dd class={styles.scope}>{vm.lesson.precondition}</dd>
              </div>
              <div class={styles.scope}>
                <dt class={styles.scope}>Why the move is safe</dt>
                <dd class={styles.scope}>{vm.lesson.proof}</dd>
              </div>
              <div class={styles.scope}>
                <dt class={styles.scope}>Easy trap</dt>
                <dd class={styles.scope}>{vm.lesson.trap}</dd>
              </div>
              <div class={styles.scope}>
                <dt class={styles.scope}>{vm.lesson.time}<br />{vm.lesson.space}</dt>
                <dd class={styles.scope}>{vm.lesson.cost}</dd>
              </div>
            </dl>
            <div class={classNames(styles, 'next-step')}>
              <NavigationLink href={vm.tabs[1].href} label="Watch the pointer trace" primary />
            </div>
          </section>
        {:else}
          <section class={classNames(styles, 'reasoning')}>
            <h2 class={styles.scope}>Can you justify the next move?</h2>
            <div class={classNames(styles, 'checks')}>
              {#each vm.lesson.checks as check, index}<article class={styles.scope}>
                  <span class={classNames(styles, 'eyebrow')}>0{index + 1}</span>
                  <h3 class={styles.scope}>{check.question}</h3>
                  <ReasoningDisclosure label="Check your reasoning" answer={check.answer} />
                </article>{/each}
            </div>
            <div class={classNames(styles, 'next-step')}>
              <NavigationLink href={vm.tabs[0].href} label="Revisit the reasoning" />
            </div>
          </section>
        {/if}
        {#if view !== 'implementations'}<footer class={classNames(styles, 'lesson-links')}>
            <a class={styles.scope} href={vm.lesson.reference} target="_blank" rel="noopener noreferrer"
              >Hello Interview reference ↗</a
            >
            {#each vm.lesson.connections as link}<NavigationLink href={link.href} label={link.title} />{/each}
          </footer>{/if}
      </div>
    </TabWorkspace>
    <StudyCheckin topicKey="problems/{id}" title={vm.lesson.title} href={vm.tabs[0].href} domain="problems" />
  </div>
{/if}
