<script>
  import styles from './view.module.css';
  import { classNames } from '../class-names.ts';
  import { createViewModel } from './view-model.svelte.ts';

  let { topicKey, title, href, domain, showNotes = true } = $props();
  const vm = createViewModel(() => ({ topicKey, title, href, domain }));
</script>

<section class={classNames(styles, 'study-checkin')} aria-label="Study check-in for {title}">
  <div class={classNames(styles, 'checkin-bar')}>
    <span class={classNames(styles, 'checkin-label')}>Study check-in</span>
    <div class={classNames(styles, 'checkin-actions')} role="group" aria-label="Confidence status">
      <button
        type="button"
        class={classNames(styles, 'status-button reviewing', { active: vm.status === 'reviewing' })}
        aria-pressed={vm.status === 'reviewing'}
        onclick={() => vm.toggle('reviewing')}
      >
        Reviewing
      </button>
      <button
        type="button"
        class={classNames(styles, 'status-button confident', { active: vm.status === 'confident' })}
        aria-pressed={vm.status === 'confident'}
        onclick={() => vm.toggle('confident')}
      >
        Confident
      </button>
    </div>
  </div>
  {#if showNotes}
    <details class={classNames(styles, 'notes-disclosure')}>
      <summary class={classNames(styles, 'notes-summary')}>
        <span class={styles.scope}>My study notes</span>
        {#if vm.hasNote}<span class={classNames(styles, 'saved-tag')}>Saved locally</span>{/if}
      </summary>
      <div class={classNames(styles, 'notes-body')}>
        <label class={classNames(styles, 'notes-label')} for={vm.inputId}>
          Jot down the invariant, edge case, or question to review next time.
        </label>
        <textarea
          class={classNames(styles, 'notes-input')}
          id={vm.inputId}
          rows="3"
          maxlength="2000"
          value={vm.note}
          oninput={vm.updateNote}
          placeholder="Write your own reminder for {title}…"></textarea>
        <p class={classNames(styles, 'notes-hint')}>Stored privately in this browser.</p>
      </div>
    </details>
  {/if}
</section>
