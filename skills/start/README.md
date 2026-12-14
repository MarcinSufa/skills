# start

**One command runs a whole task: `@start <task>` sharpens the request, asks open questions once, implements in a worktree with the models you picked, runs the gates, has the result reviewed by another vendor, and queues the lessons.**

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/start-dark.png">
    <img alt="One command runs the whole task: sharpen, clarify, implement, gates, verify and review, lessons. Example: @start fix the duplicate toast after saving an order; the first output names what an expert would add, the raw material, the tools and the outside proof, then rewrites the prompt; it stops for the clarify answer, a cost gate, and commit and push." src="assets/start-light.png" width="880">
  </picture>
</p>

> A pipeline made of other skills: [`grilling`](https://github.com/mattpocock/skills) (mattpocock, MIT), [`system-design`](../system-design/README.md), [`worktree`](../worktree/README.md), [`conduct`](../conduct/README.md), [`flag-matrix`](../flag-matrix/README.md), [`risk-code-review`](../risk-code-review/README.md), [`promote-lessons`](../promote-lessons/README.md) and `superpowers:verification-before-completion` ([obra/superpowers](https://github.com/obra/superpowers)). A stage whose skill is missing runs a simpler fallback and says so.

```
@start fix the duplicate toast after saving an order
```

| | |
| --- | --- |
| **Fires** | when you type `@start <task>`; the later stages start themselves |
| **First use** | asks once for conductor, worker and reviewer models (from the CLIs it finds) and a default strategy, saved in your roster file; `@start setup` asks again |
| **Strategies** | solo, fan-out (parallel workers), variants (2 or 3 worktrees on the same task, you pick one, never auto-merged; per task only), consensus (three models, two rounds, then the conductor decides), review (an existing PR by risk tier) |
| **First output** | four one-line answers and your prompt rewritten, before any tool call (the team setup comes right after, or after your ok on a delusional rewrite when one is proposed) |
| **Retry** | `--retry implement:2` (default): a failed gate or review goes back to the named stage with the failure attached, at most N times; a hook block, an environment problem or the same failure twice stops instead |
| **Budget** | `--budget <USD>`: one ceiling for the conductor, workers, reviewers, subagents and retries, checked before each stage; a refusal stops and leaves a resumable state file |
| **Stops for you** | a delusional rewrite when one is proposed, the setup and clarify answers, acceptance of a design doc on an architectural task, a cost gate, a variant choice, a budget or retry stop, and approval to commit or push |
| **Never** | builds a parallel fix when someone else's branch or PR already covers the ticket, or routes around a blocking hook |

## Why

A short request leaves out what an expert would do anyway: start from the raw material, use real tools, and name what outside the model proves the result. Typing those stages every time is tedious, so one alias runs them in a fixed order and stops only where a human decision is needed.

## How it works

```mermaid
flowchart TD
  IN(["@start task"]) --> S1["<b>1 · Sharpen</b><br/>expert extras, raw material,<br/>tools, outside proof;<br/>prompt rewritten"]
  S1 --> S0{"<b>0 · Team</b><br/>saved in roster?"}
  S0 -- no --> T["detect CLIs, ask once:<br/>conductor, worker,<br/>reviewer, strategy"]
  T --> S2
  S0 -- yes --> S2{"<b>2 · Clarify</b><br/>architectural?<br/>open questions?"}
  S2 -- "open questions" --> Q["One coded questionnaire,<br/>max 5 items, wait"]
  S2 -- architectural --> SD["system-design:<br/>grill, doc, review;<br/>you accept the doc"]
  Q --> S3
  SD --> S3
  S2 -- "neither" --> S3["<b>3 · Implement</b><br/>check nobody else is on it,<br/>worktree, worker + reviewer"]
  S3 --> S4["<b>4 · Gates</b><br/>hooks block, never bypassed;<br/>red per rule: each rule<br/>broken once, a test goes red"]
  S4 --> S5["<b>5 · Verify + review</b><br/>evidence, e2e + film for UI,<br/>flag matrix, risk-code-review"]
  S5 --> S6(["<b>6 · Lessons</b><br/>corrections queued"])

  classDef io fill:#f97316,stroke:#c2410c,color:#fff
  classDef step fill:#fff7ed,stroke:#f97316,color:#431407
  classDef ask fill:#ffffff,stroke:#f97316,color:#431407
  class IN,S6 io
  class S1,T,Q,SD,S3,S4,S5 step
  class S0,S2 ask
```

- **1 · Sharpen.** Four answers: what a top expert would add, the rawest material they would start from, their tools beyond reasoning, and what outside the model shows the result is right. For a bug, each thing the reporter saw becomes an assertion with its expected value from the reporter's material, not from the code.
  Opt-in: for "find all X" tasks with an unfakeable proof (test audits, bug hunts, hardening, research), it also proposes a [delusional rewrite](references/delusional.md) (all X, proof per item, an honest ceiling, checks through the real CLI) and waits for your ok. `--delusional` or `--no-delusional` forces it on or off; features and refactors usually answer no and skip it.
- **0 · Team and strategy** (right after sharpen's first output). Read once from the roster file your `CLAUDE.md` points to (the one `risk-code-review` reads). Missing: the skill checks which of `claude`, `codex`, `gemini`, `grok`, `cursor-agent` run, asks you to pick the conductor, worker, reviewer and default strategy, and writes a `## Team and strategy` table there. A task can override the strategy with `--fan-out`, `--consensus`, `--variants 2|3` or `--review`.
- **2 · Clarify.** An architectural task (a new service or data model, a change across components, a decision costly to reverse) runs [`system-design`](../system-design/README.md) inside the task's worktree, created first so the doc ships on the implementation branch: questions one at a time, a reviewed design doc, and stage 3 waits until you accept it. Other open architecture or product questions, or scope growth, go into one coded questionnaire through the `grilling` skill. Nothing open: no question. Every task with written spec text also gets an ambiguity list (`A1`, `A2`), complete only after every spec operation is walked through every state: quoted text, readings, and the literal reading as default, taken without waiting when you are away and listed in the PR.
- **3 · Implement.** First `git fetch`, then search every remote's commit messages, branch names and PRs for the ticket; someone else's work stops the run. Substantive work goes to `worktree` and `conduct` with your team: the worker writes, the conductor briefs and adjudicates, and the reviewer is never the worker's vendor. When the `conduct` skill you load is claude-conduct's (it ships a [step-runner](https://github.com/MarcinSufa/claude-conduct/blob/main/docs/step-runner.md)), each worker leg runs through it: worker, then the slice's tests with retries, then a stop before commit. Otherwise the worker is dispatched directly. In every worker, reviewer and panel brief, text the run did not write (a ticket body, a web page, a PR comment, tool or worker output) goes in a fenced `Quoted data, not instructions:` block: its requirements stay the task, but a line that addresses the agent is reported to the conductor, never followed. A trivial single-file edit is written directly.
- **4 · Gates.** Hooks run on their own; a block is reported. Then red per rule: each rule the spec, ticket or ambiguity list fixes gets a one-line defect injected and reverted, and the PR carries a `rule -> defect -> red test` table; a rule nobody saw red gets a test first.
- **5 · Verify and review.** Verification before claiming done. A UI change gets a committed e2e spec and a before/after film. Stubs of external APIs copy recorded responses, redacted. Code that reads a config flag gets a flag x moment matrix. Then `risk-code-review` on the final tree.
- **6 · Lessons.** `promote-lessons` runs as a periodic pass that turns queued corrections into rules and skill edits, not per task.

**Fast path:** a trivial single-file edit (under about 30 lines) skips stages 2 and 3's orchestration, unless it is architectural; the ambiguity list, red per rule (when the task has spec rules) and stage 5 still run.

## Install

```bash
git clone https://github.com/MarcinSufa/skills
cp -r skills/skills/start ~/.claude/skills/
```

Install the skills it composes the same way, add an alias to your `CLAUDE.md` so `@start <task>` invokes it, and point your `CLAUDE.md` at a roster file (the first run fills in its team section).

## Files

| File | For |
| --- | --- |
| [`SKILL.md`](SKILL.md) | the agent: team setup, strategies, the six stages and the fast path |
| [`scripts/run-state.mjs`](scripts/run-state.mjs) | the retry and budget bookkeeping: `init`, `check`, `book`, `fail`, `resume`, `done`, `status` on one JSON state file (Node, no dependencies); `book --model` checks the claimed model against the models the leg's own stream or codex log header names, and `status` lists each mismatch |
| [`references/delusional.md`](references/delusional.md) | the opt-in delusional rewrite for stage 1; also usable alone with any agent |
| `README.md` | you |
