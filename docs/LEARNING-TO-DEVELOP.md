# Learning to develop Relish with Claude: the hidden curriculum

For Diya. This is the stuff experienced developers assume everyone already knows and therefore
never write down. Claude reads this file too: when it is in **educator mode** (see `CLAUDE.md`),
it will point back to these ideas as they come up, and it will say each time that it is doing so
because it is in semi-educator mode. Tell it *"turn off educator mode"* when you no longer want
that, or *"educator mode on"* to get it back.

---

## 1. Mental models (the vocabulary everyone uses without explaining)

- **Repository (repo).** The folder that holds the site's code and, in our case, the research and
  docs. It lives on GitHub. Every change is recorded forever.
- **Commit.** A saved snapshot with a one-line message ("Add iron article"). Think "track changes",
  but you choose when to save and you can always go back.
- **Branch.** A parallel copy where work happens without touching the live site. `main` is the
  live branch. Work goes on a branch, gets a preview link, then is **merged** into `main`.
- **Pull request (PR).** "Here is a branch, please look at it before it merges." Even solo, the PR
  is where the preview link and the checks live.
- **Deploy.** Publishing. Cloudflare Pages watches `main`; every merge publishes within minutes.
  Every previous deploy is kept, so **rollback** is a click.
- **Environment variable / secret.** A named setting the site reads at run time (`NOTION_TOKEN`).
  Secrets are never in the code; they are typed into the hosting dashboard once.
- **API key / token.** A password for a program rather than a person. Treat it like a bank card
  number: vault only, never chat, rotate if it leaks.
- **API.** A way for one program to talk to another (our site talks to Notion's API to add a row).
- **DNS.** The phone book that turns `relish.com` into a server address, and tells the world which
  servers may send email as us (that is why Resend asks for DNS records).
- **Build.** Turning source files into the files a browser loads. `npm run build` must pass before
  anything ships; if it fails, nothing broke live, it just refused to publish.
- **Dependencies / `node_modules`.** Other people's code our site uses. `package.json` lists them.
- **Localhost.** The site running only on your computer (`npm run dev`), for looking before publishing.
- **Frontend / backend.** What the browser shows vs. what runs on a server (our `functions/` folder).

## 2. The development loop (loop engineering)

Every piece of work is the same loop, and the loop is the skill:

1. **State the end in a checkable sentence.** Not "improve the homepage" but "the hero stats are
   replaced by non-numeric copy and `npm run build` passes and the preview looks right on a phone."
2. **Make the change small enough to check.** One article, one section, one bug.
3. **Check it** (build, preview, reviewer agent). If the check fails, the loop tightens: smaller
   change, better check.
4. **Record it** (commit message, a line in `prompts.md`, a lesson in `CLAUDE.md` if you learned one).
5. **Repeat.**

"Loop engineering" also means designing the *checks* so the loop cannot lie to you: the build
that must pass, the evidence auditor that re-fetches every citation, the newsletter script that
refuses to send without Approved. Good developers spend as much effort on the checks as on the work.

## 3. Prompt engineering (how to ask so you get what you meant)

- **Give the end state, the constraints, and the check.** "Write the iron article for vegetarian
  women. Constraints: our voice, every claim cited, no supplement brands. Check: run the evidence
  auditor and show me the verdict."
- **Name the files or pages** when you know them; otherwise describe the screen ("the green box at
  the bottom of the lean page").
- **Ask for a plan first when it is big.** "Plan this before you change anything" (in Claude Code,
  Shift+Tab switches to plan mode). Approve the plan, then let it build.
- **Ask for options when you are unsure.** "Give me three headline options with the trade-off of each."
- **Say what to preserve.** "Keep the citations and the step numbers."
- **Paste the error.** Whole error messages, not paraphrases.
- **Verbatim matters for living docs.** When you state a goal, Claude records it word for word in
  `prompts.md`, so say it the way you would want to read it back in six months.
- **Voice dictation is fine, but read the interpretation.** Claude restates garbled asks; check it.

## 4. Asking for the big machinery: kings, queens, subagents, workflows

- **A subagent** is a fresh Claude with its own context that does one job and reports back.
  Use it for anything that reads many files or the web: "Use a subagent to research X and write
  the result to `research/<folder>/raw/x.md` in PROTOCOL format."
- **Queens** are subagents that own a whole topic and its structure (one folder, one README, they
  may spawn workers). **A king** is the session that designs the queens, reads their READMEs, and
  steers them into fields they would not have picked themselves ("round 2").
- **How to ask for it:** "Act as king. Read `research/PROTOCOL.md`. Launch queens for these
  domains: … . Each writes its README. Then do a round 2: send each queen into two fields it did
  not cover, run a retraction sweep, and write the one-pager." That sentence is the whole
  incantation; the protocol file carries the details.
- **Limits that matter:** at most about 20 agents can run at once in a session, and this
  machine needs 10% CPU/RAM headroom. Ask for waves of five, not eleven at once.
- **Reviewer agents** in `.claude/agents/` (`article-reviewer`, `evidence-auditor`) are subagents
  with a fixed job. "Run the evidence auditor on this file" is enough.
- **Skills** (`.claude/skills/`) are written procedures Claude follows when you type `/name`,
  e.g. `/newsletter-send`. Ask Claude to write a new skill when you notice yourself giving the
  same instructions twice.
- **Routines** are scheduled cloud agents (claude.ai/code → Routines): "every Monday, draft this
  week's letter into the Notion Campaigns draft." Give them only the connectors they need.
- **Workflows** are scripts that orchestrate many agents deterministically; ask for one only when
  you want dozens of agents and know the cost.

## 5. The surfaces Claude lives in (and when to use each)

- **Claude Code desktop or terminal** on your computer: for changing the site. It edits files,
  runs the build, shows previews.
- **claude.ai/code (web)**: the same, in a browser, useful when you are away from your machine.
- **Editor extension** (VS Code, JetBrains): Claude inside the editor; nice once you read code.
- **Claude in Slack**: ask questions and hand off small tasks from a Slack workspace; set it up
  with `/install-slack-app` from Claude Code. Good for "remind me / summarize / draft", not for
  editing the site.
- **Connectors** (Notion, Gmail, Google Drive, Calendar): Claude reads and writes those services
  as you. Attach only what a task needs; never attach an email-sending connector to an automation.
- **Slash commands worth knowing:** `/clear` (fresh start between tasks), `/compact` (shrink a long
  conversation), `/loop` (repeat a check on an interval), `/help`.

## 6. Tools a developer assumes you have

- **A password manager** (1Password or Bitwarden) with a shared "Relish" vault. Non-negotiable.
- **GitHub account** with two-factor auth; the GitHub mobile app for approving merges on the go.
- **A terminal** you can open even if you rarely type in it (Claude Code runs there).
- **Node.js** installed (the site's build tool). `npm ci` installs dependencies; `npm run dev`
  previews locally; `npm run build` is the pre-publish check.
- **Browser developer tools** (right-click → Inspect): the "Device toolbar" icon shows the phone
  view; the Console tab shows errors. You only need those two.
- **A notes system for decisions.** Ours is `prompts.md` (asks and decisions) and `CLAUDE.md`
  (rules and lessons). Keep them honest; they are what future sessions read first.
- **Bookmarks** (make a folder called Relish):
  - Cloudflare dashboard → Pages project (deploys, rollbacks, env vars)
  - Notion → Relish — Newsletter Ops (Subscribers, Campaigns)
  - Resend → Emails (delivery, bounces) and Domains
  - GitHub → relish repo → Pull requests
  - claude.ai/code → Routines
  - Google Search Console (once verified)
  - The live site and the latest preview link
  - `research/ONE-PAGER.md` on GitHub (the plan)

## 7. Ways of working that keep a solo project sane

- **One objective per session.** Start by reading the last three rows of `prompts.md`; end by
  adding one. `/clear` between objectives.
- **Small, frequent merges** beat big, rare ones. A change you can describe in one sentence.
- **Never edit the live site directly.** Branch → preview → merge. Rollback exists for a reason.
- **Keep secrets out of the repo.** If a key ever lands in a file, rotate it that day.
- **Write things down where the next reader will look**, not where it was convenient. Lessons go
  in `CLAUDE.md`; asks in `prompts.md`; evidence in `research/`.
- **Read the check, not the reassurance.** "Build passed, preview at <link>" is evidence. "It
  should work" is not.
- **Weekly (15 min):** look at Resend bounces/complaints, the Subscribers count, and any open PRs.
  **Monthly (30 min):** ask Claude to run the citation recheck and a research sweep.
- **Health content is regulated content.** Fake testimonials, invented stats, "dietitian" without
  a licence, and supplement links are legal problems, not style choices. Claude is told to refuse
  them; back it up.

## 8. When you are stuck

- Paste the whole error into Claude and say what you were trying to do.
- Ask "what are the three most likely causes, and how would you check each?"
- Ask for a rollback if the live site is wrong; investigate afterwards.
- If Claude seems to loop or repeat itself, `/clear` and restate the objective in one sentence.
- The research folder probably already has the answer: "search `research/` for X".
