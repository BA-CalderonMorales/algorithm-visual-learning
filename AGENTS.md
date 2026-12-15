# AGENTS.md - DSA Study Studio

## Shape

- Svelte 5 + Vite study site: `src/<domain>/` (algorithms, structures, discrete, complexity, problems), shared UI in `src/shared/`, app shell in `src/app/`.
- Pure rules/data in `model.ts`, reactive state in `view-model.svelte.ts`, markup in `view.svelte`, styles in colocated `view.module.css`.
- New data-structure lessons: add `*-lessons.ts` plus a trace story in `src/structures/components/trace/`, then register in `src/structures/lessons.ts`, `src/structures/model.ts`, `trace/model.ts`, and practice questions in `src/shared/ui/reasoning-practice/model.ts`.

## Hard rules (enforced by `npm run test:architecture`)

- Every hand-maintained source file is at most 500 physical lines.
- UI corners are square: `border-radius: 0`.
- Run `npm run format` before committing.

## Verify before pushing

```bash
npm run verify        # static + model checks (fast)
npm run test:console  # zero console errors/warnings on every route (needs `npm run build` first)
```

Browser suites (`test:study`, `test:navigation`, ...) need the dev server: `npm run dev -- --host 127.0.0.1 --port 5175`.

## Branches and CI

- `develop` is the default base and deploys to GitHub Pages (`pages.yml`).
- `ci.yml` runs gates on pull requests only. It never deploys and is not a required check.
- Do not add branch protection or required checks without asking the owner.
- Commit with the GitHub noreply email; GitHub rejects pushes that expose a private address.
