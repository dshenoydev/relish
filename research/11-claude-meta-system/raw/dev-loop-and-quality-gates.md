---
title: The dev loop and quality gates for a solo dev + Claude Code on Relish
queen: 11-claude-meta-system
worker: w4-devloop
date: 2026-09-23
topic_tags: [dev-loop, plan-mode, worktrees, branching, vitest, playwright, axe, eslint, prettier, github-actions, cloudflare-pages, cleanup]
meta_level: meta
relish_relevance: high
confidence: high
sources_count: 11
---

## Summary (5 sentences max)
Anthropic's own guidance reduces to one constraint and one loop: the context window degrades as it fills, so give Claude a check it can run (tests, build, screenshot) and separate explore → plan → implement → commit [1][2]. Relish today has none of the checks: `package.json` has only `dev/build/preview`, no lint, no tests, no CI, no `.claude/`, and a root directory that mixes live CSS (imported by `src/main.jsx`) with dead Claude Design exports [repo]. Cloudflare Pages already gives a preview URL per branch (`<branch>.<project>.pages.dev`) and production from `main`, which makes trunk-based development with short-lived branches the natural model [5]. The proposed stack is deliberately boring: ESLint 9 flat config + Prettier, Vitest + Testing Library route-smoke tests, Playwright + `@axe-core/playwright` for every route, lychee on `dist/`, a citation resolver script, and one GitHub Actions workflow that runs them on PRs [6][7][8][9][10]. Exact config files are below; the cleanup of legacy root files is a 20-minute task with one `main.jsx` import change.

## Key findings (bulleted, each with an inline source [n])
- **Session ritual from the docs.** Enter plan mode with `Shift+Tab` (status bar shows `⏸ plan mode on`) or `claude --permission-mode plan`; `Ctrl+G` opens the plan in your editor; skip planning "if you could describe the diff in one sentence"; `/clear` between unrelated tasks; after two failed corrections, `/clear` and rewrite the prompt; `/compact <instructions>` or rewind-and-summarize for partial compaction; `/btw` for side questions that should not enter context [1].
- **Verification-first prompting.** "Write a validateEmail function. Example test cases: … run the tests after implementing" beats "implement a function"; ask for evidence (test output, command output, screenshot) rather than assertions; a `Stop` hook can block the turn from ending until a check passes (overridden after 8 consecutive blocks); `/goal` re-checks a condition every turn [1].
- **Parallelism.** `claude --worktree <name>` creates `.claude/worktrees/<name>/` on branch `worktree-<name>`; add `.claude/worktrees/` to `.gitignore`; `.worktreeinclude` copies gitignored files like `.env` into new worktrees; on exit Claude asks keep/remove if there is work; Windows junctions are handled safely since v2.1.205 [3][4]. Writer/Reviewer as two sessions is recommended because "a fresh context improves code review since Claude won't be biased toward code it just wrote" [1].
- **Interview → spec → fresh session.** For larger features: "Interview me in detail using the AskUserQuestion tool… then write a complete spec to SPEC.md", then start a new session to implement [1].
- **Cloudflare Pages.** Non-production branches get `<hash>.<project>.pages.dev` and `<branch>.<project>.pages.dev` (lowercased, non-alphanumerics → `-`); previews are public unless Cloudflare Access is enabled under Settings > General; the Vite/React preset is build `npm run build`, output `dist` [5][11].
- **Vitest** reads `vite.config.*` automatically; add `test: { environment: 'jsdom', setupFiles }`; `vitest run` for CI. Current Vitest requires Vite ≥ 6.4 and Node ≥ 22.12, so Relish (Vite 5) should either pin Vitest 3.x or upgrade Vite in the same PR [6].
- **Playwright**: `npm init playwright@latest`; `playwright.config` with `webServer` to start `vite preview`; `npx playwright test`; `npx playwright show-report` [7]. **axe**: `new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa']).analyze()`, assert `violations` is empty [8].
- **ESLint 9/10** uses `eslint.config.js` exporting `defineConfig([...])` from `eslint/config`; `.eslintrc` is deprecated [9].
- **Links**: `lycheeverse/lychee-action@v2` with `args` globs and a `.lycheeignore` of regexes; `fail: true` by default [10].
- **Repo reality (verified by reading files):** `src/main.jsx` imports `../styles.css ../logo.css ../sections.css ../article.css ../creator.css ../goal.css`; root `*.jsx`, `Relish - *.html` (Babel-standalone) and `uploads/*.png` are not referenced by `index.html` or `src/`; `.gitignore` = `.thumbnail, scraps/, node_modules/, dist/`; `.idea/` and `research/` are untracked [repo].

## What Relish should do with this (concrete: feature, article, data, policy, or process)
**1. The "sitting down" ritual (10 minutes, every session).**
1. `git pull --ff-only && git status` (the `SessionStart` hook prints this).
2. If `package-lock.json` changed: `npm ci`.
3. Read the last 3 rows of `docs/prompts.md`; pick exactly one objective; write it as the first prompt.
4. Decide mode: one-sentence diff → just do it; else `Shift+Tab` into plan mode, `Ctrl+G` to edit the plan, approve.
5. Branch: `git switch -c feat/<slug>` (or `claude --worktree <slug>` for a parallel second task).
6. Implement with a check named up front ("add the test first, then make it pass").
7. `/deploy-check`; commit with a conventional message; push; paste the `<branch>.relish.pages.dev` URL into the PR.
8. `/clear` before the next objective; the `Stop` hook appends the session row.

**2. Branching for a solo dev on Pages.** Trunk-based: `main` = production; `feat/*`, `content/*`, `fix/*` branches live < 2 days; PR to `main` even solo (CI runs, preview URL is in the PR, history is reviewable); squash-merge; tags `v0.x` at milestones. Enable Cloudflare Access on previews once real reader emails are collected.

**3. Legacy cleanup (one PR, ADR-0002).**
```bash
git mv styles.css logo.css sections.css article.css creator.css goal.css src/styles/
# then in src/main.jsx: import './styles/styles.css'; … (six lines)
git tag v0-design-export           # preserve the original exports forever
git rm app.jsx article.jsx creator.jsx goal.jsx home-part1.jsx home-part2.jsx logo.jsx tweaks-panel.jsx "Relish - "*.html
git rm -r uploads
npm run build && npm run preview   # verify all six routes render identically
```
If Amit wants to keep the HTML exports browsable, `git mv` them to `legacy/` instead of `git rm`, and add `legacy/` to `.eslintignore`-equivalent `ignores` in the flat config.

**4. `.gitignore` (replace).**
```gitignore
node_modules/
dist/
.thumbnail
scraps/
.idea/
.vscode/
.env
.env.*
coverage/
playwright-report/
test-results/
.claude/settings.local.json
.claude/worktrees/
.claude/state/
CLAUDE.local.md
```

**5. `package.json` scripts and devDependencies (proposal).**
```json
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "preview": "vite preview --port 4173",
  "lint": "eslint .",
  "format": "prettier --write .",
  "test": "vitest",
  "test:ci": "vitest run --reporter=verbose",
  "e2e": "playwright test",
  "check:citations": "node scripts/check-citations.mjs",
  "check:links": "lychee --no-progress --accept 200,206,429 \"dist/**/*.html\"",
  "verify": "npm run lint && npm run test:ci && npm run build && npm run e2e && npm run check:citations"
},
"devDependencies": {
  "@axe-core/playwright": "^4",
  "@playwright/test": "^1",
  "@testing-library/jest-dom": "^6",
  "@testing-library/react": "^16",
  "@vitejs/plugin-react": "^4.3.1",
  "eslint": "^9",
  "eslint-plugin-jsx-a11y": "^6",
  "eslint-plugin-react": "^7",
  "eslint-plugin-react-hooks": "^5",
  "globals": "^15",
  "jsdom": "^25",
  "prettier": "^3",
  "vite": "^5.2.11",
  "vitest": "^3"
}
```
(Vitest 3.x pinned to stay compatible with Vite 5; a later ADR can upgrade both.)

**6. `eslint.config.js`.**
```js
import { defineConfig } from 'eslint/config';
import js from '@eslint/js';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import globals from 'globals';

export default defineConfig([
  { ignores: ['dist/**', 'legacy/**', 'research/**', 'playwright-report/**'] },
  js.configs.recommended,
  {
    files: ['src/**/*.{js,jsx}', 'scripts/**/*.mjs', 'tests/**/*.{js,jsx}'],
    plugins: { react, 'react-hooks': reactHooks, 'jsx-a11y': jsxA11y },
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: { ...globals.browser, ...globals.node }, parserOptions: { ecmaFeatures: { jsx: true } } },
    settings: { react: { version: 'detect' } },
    rules: { ...react.configs.flat.recommended.rules, ...reactHooks.configs.recommended.rules, ...jsxA11y.flatConfigs.recommended.rules, 'react/react-in-jsx-scope': 'off', 'react/prop-types': 'off' },
  },
]);
```
**`.prettierrc`:** `{ "singleQuote": true, "semi": true, "printWidth": 100, "trailingComma": "es5" }` plus `.editorconfig` (`indent_style = space`, `indent_size = 2`, `end_of_line = lf`).

**7. Vitest — add to `vite.config.js`.**
```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  test: { environment: 'jsdom', globals: true, setupFiles: ['./tests/setup.js'], include: ['tests/unit/**/*.test.jsx'] },
});
```
`tests/setup.js`: `import '@testing-library/jest-dom/vitest';`
`tests/unit/routes.test.jsx`:
```jsx
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../src/App';

const routes = ['/', '/article', '/creator', '/lean', '/strength', '/longevity'];
describe.each(routes)('route %s', (path) => {
  it('renders without throwing and has an h1', () => {
    render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
    expect(screen.getAllByRole('heading', { level: 1 }).length).toBeGreaterThan(0);
  });
});
it('goal configs have six steps and no placeholder copy', async () => {
  for (const slug of ['lean', 'strength', 'longevity']) {
    const { default: cfg } = await import(`../../src/config/${slug}.js`);
    expect(cfg.steps).toHaveLength(6);
    expect(JSON.stringify(cfg)).not.toMatch(/438 articles|lorem|TODO/i);
  }
});
```

**8. Playwright.** `playwright.config.js`:
```js
import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/e2e',
  webServer: { command: 'npm run preview', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI },
  use: { baseURL: 'http://localhost:4173' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }, { name: 'mobile', use: { ...devices['iPhone 13'] } }],
});
```
`tests/e2e/smoke.spec.js`:
```js
import { test, expect } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
const routes = ['/', '/article', '/creator', '/lean', '/strength', '/longevity'];
for (const path of routes) {
  test(`${path} loads clean and passes axe`, async ({ page }) => {
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto(path);
    await expect(page.locator('h1').first()).toBeVisible();
    expect(errors).toEqual([]);
    const a11y = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(a11y.violations).toEqual([]);
    await expect(page).toHaveScreenshot(`${path.replace('/', '') || 'home'}.png`, { maxDiffPixelRatio: 0.02 });
  });
}
```

**9. `scripts/check-citations.mjs` (sketch).** Walk `src/content/**` and `src/config/*.js`; regex `PMID:\s*(\d+)` and `10\.\d{4,9}/\S+`; resolve PMIDs in batches of 100 via `esummary.fcgi?db=pubmed&id=…&retmode=json` (throttle 3/s, add `api_key` if `NCBI_API_KEY` is set) and DOIs via `https://api.crossref.org/works/<doi>?mailto=$RELISH_CONTACT_EMAIL`; fail on any miss; warn when `lastReviewed` is older than 180 days; print a table. Cache results in `.claude/state/citations.json` for 7 days so CI stays fast.

**10. `.github/workflows/ci.yml`.**
```yaml
name: ci
on: { pull_request: {}, push: { branches: [main] } }
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npm run lint
      - run: npm run test:ci
      - run: npm run build
      - run: npx playwright install --with-deps chromium
      - run: npm run e2e
      - run: npm run check:citations
        env: { NCBI_API_KEY: ${{ secrets.NCBI_API_KEY }}, RELISH_CONTACT_EMAIL: ${{ secrets.RELISH_CONTACT_EMAIL }} }
      - uses: lycheeverse/lychee-action@v2
        with: { args: "--no-progress --accept 200,206,429 'dist/**/*.html'", fail: true }
      - uses: actions/upload-artifact@v4
        if: failure()
        with: { name: playwright-report, path: playwright-report }
```
Add `.lycheeignore` with `^https://fonts\.gstatic\.com` and `^mailto:`. Add a `.node-version` file (`20`) so Cloudflare Pages and Actions build on the same Node. Dependabot: `.github/dependabot.yml` weekly for npm and github-actions.

## Adjacent-field connections (what other domain does this touch?)
- **01-product-ux:** the Playwright screenshot baseline doubles as the design-regression net for tweaks-panel changes.
- **02-nutrition-science-data:** `check-citations.mjs` is the technical enforcement of the "everything cited, last-reviewed dates" promise.
- **Manufacturing (poka-yoke):** each gate is a mistake-proofing device; the goal is that the wrong thing cannot ship, not that people remember to check.

## Open questions / what we could not verify
- Cloudflare's NODE_VERSION / `.node-version` handling was not on the fetched build-configuration page; confirm in the Pages "Build system" docs before relying on it.
- Screenshot tests are brittle across OSes (font rendering); generate baselines in CI (Linux) only, and keep `maxDiffPixelRatio` loose or skip on Windows.
- Whether Vitest 3.x + Vite 5 + `@vitejs/plugin-react` 4 resolve cleanly on Node 20 was not installed here; do it in the tooling PR and pin what works.

## Sources
[1] Best practices for Claude Code — https://code.claude.com/docs/en/best-practices — (2026, docs)
[2] Common workflows — https://code.claude.com/docs/en/common-workflows — (2026, docs)
[3] Run parallel sessions with worktrees — https://code.claude.com/docs/en/worktrees — (2026, docs)
[4] Settings files and precedence — https://code.claude.com/docs/en/settings — (2026, docs)
[5] Cloudflare Pages preview deployments — https://developers.cloudflare.com/pages/configuration/preview-deployments/ — (docs)
[6] Vitest guide — https://vitest.dev/guide/ — (docs)
[7] Playwright installation — https://playwright.dev/docs/intro — (docs)
[8] @axe-core/playwright README — https://github.com/dequelabs/axe-core-npm/blob/develop/packages/playwright/README.md — (docs)
[9] ESLint configuration files (flat config) — https://eslint.org/docs/latest/use/configure/configuration-files — (docs)
[10] lychee-action — https://github.com/lycheeverse/lychee-action — (docs)
[11] Cloudflare Pages build configuration — https://developers.cloudflare.com/pages/configuration/build-configuration/ — (docs)
[repo] D:\Users\ashenoy00000\PycharmProjects\relish — package.json, vite.config.js, src/main.jsx, src/App.jsx, .gitignore, root listing (read 2026-09-23)
