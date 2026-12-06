# skills

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/skills-dark.png">
    <img alt="Agent skills that make the agent check its own work. Before the work: start, system-design, worktree, verify-env. While it works: supply-chain-guard, bigfile-guard, i-have-adhd, conduct, docs-vs-code-precedence. Before the merge: risk-code-review, flag-matrix, explain-gate. After the merge: promote-lessons." src="docs/assets/skills-light.png" width="880">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/MarcinSufa/skills/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/MarcinSufa/skills/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue.svg"></a>
  <a href="https://github.com/MarcinSufa/skills/tags"><img alt="Version" src="https://img.shields.io/github/v/tag/MarcinSufa/skills?label=version&sort=semver"></a>
</p>

Agent skills for Claude Code (they also work in other agents that read `SKILL.md` folders). Each skill folder has a `README.md` for people and a `SKILL.md` for the agent. Upstream skills credit their authors; "own" means written here.

### Before the work

| Skill | What it does | Upstream |
| --- | --- | --- |
| [start](skills/start/README.md) | `@start <task>` pipeline: sharpen, clarify, implement, gates, review, lessons, with solo, fan-out (`--fan-out`), consensus (`--consensus`) and review (`--review`) strategies. A cost gate precedes fan-out or consensus; sharpen's delusional rewrite is opt-in (`--delusional` / `--no-delusional`). | own |
| [system-design](skills/system-design/README.md) | Grills you one question at a time, writes a design doc, has another vendor review it, and waits for your acceptance; also interview practice | own; ideas from mattpocock, google, codeMaestro78, binodta (credited in its README) |
| [worktree](skills/worktree/README.md) | Own git worktree per substantive task, with keep or remove rules | own |
| [verify-env](skills/verify-env/README.md) | Read-only doctor for the host and session before a long run | own |

### While it works

| Skill | What it does | Upstream |
| --- | --- | --- |
| [conduct](skills/conduct/README.md) | Multi-model orchestration: the driving session briefs and adjudicates, workers from several vendors implement and review. A team named by the caller in a brief, `start` or the roster file takes precedence over the routing table, but is still rejected if its reviewer shares the worker's vendor. A caller's decision record with answers from two vendors skips the Opinion stage for that question. | own |
| [supply-chain-guard](skills/supply-chain-guard/README.md) | Release cooldown for package managers plus a hook that diffs what an install would add | own |
| [bigfile-guard](skills/bigfile-guard/README.md) | Flags staged text files over about 5000 tokens that are new or grew, so agents can read files whole | own |
| [i-have-adhd](skills/i-have-adhd/README.md) | Answers shaped for an ADHD reader: next action first, numbered steps, no filler | adapted from ayghri (MIT) |
| [docs-vs-code-precedence](skills/docs-vs-code-precedence/README.md) | One sentence in CLAUDE.md or AGENTS.md: when the docs and the existing code disagree, follow the code and name each conflict | own; sentence from Xu and Wu, [arXiv 2610.30571](https://arxiv.org/abs/2610.30571) |

### Before the merge

| Skill | What it does | Upstream |
| --- | --- | --- |
| [risk-code-review](skills/risk-code-review/README.md) | Code review whose depth and reviewers follow the risk of the change | own |
| [flag-matrix](skills/flag-matrix/README.md) | Tests a change that reads a flag or config setting across every flag profile and read moment | own |
| [explain-gate](skills/explain-gate/README.md) | Checks a PR's What / Why / Risk explanation against its diff | own |

### After the merge

| Skill | What it does | Upstream |
| --- | --- | --- |
| [promote-lessons](skills/promote-lessons/README.md) | Turns queued corrections into guard-hook rules and skill edits, each approved and tested | own |

## Opt-in delusional rewrite in start

The sharpen stage of `start` proposes it only when all three answers are yes: can the goal be "find ALL X"? Is there an unfakeable proof? Would "do some X" be easy to tick off without value? The user can force it with `--delusional`; `--no-delusional` turns it off.
The [rewrite](skills/start/references/delusional.md) sets a ceiling goal (all X), proof per item, an honest ceiling, and end-to-end checks through the real CLI. The user approves it before use; it works standalone with any agent.
Credit: the idea is from poteto ([post](https://x.com/poteto/status/2126754224843473374)) and Dan McAteer's [be-delusional skill](https://raw.githubusercontent.com/DannyMac180/skills/main/be-delusional/SKILL.md).

## Also recommended

Skills by other authors that this setup uses, installed from their sources:

- [pstack](https://github.com/cursor/plugins/tree/main/pstack) by poteto (MIT): `poteto-mode`, `sharpen`, `blast-radius`, `correct`, `arena` and the engineering principle skills. `start` borrows its sharpen stage and `risk-code-review` its proven safety fact. Install with `/plugin marketplace add cursor/plugins`, then `/plugin install pstack@cursor-plugins`.
- [mattpocock/skills](https://github.com/mattpocock/skills) (MIT): `grilling`, `diagnosing-bugs`, `resolving-merge-conflicts`, `to-questionnaire`, `wait-what`, `writing-for-agents`.
- [visual-explainer](https://github.com/nicobailon/visual-explainer) (MIT): self-contained HTML pages built around figures.
- [graphify](https://github.com/Graphify-Labs/graphify) (Apache-2.0): code, docs and media to a queryable knowledge graph.

Also by the same author: [claude-prompt-ab](https://github.com/MarcinSufa/claude-prompt-ab) measures whether a system prompt change actually changed the output, instead of guessing from one run.

## Install

As a Claude Code plugin (all skills, updated with `/plugin update`):

```text
/plugin marketplace add MarcinSufa/skills
/plugin install marcinsufa-skills@marcinsufa
```

Or copy the skills you want into `~/.claude/skills/` (all projects) or `<repo>/.claude/skills/` (one project):

```bash
git clone https://github.com/MarcinSufa/skills
cp -r skills/skills/risk-code-review ~/.claude/skills/
```

Some skills also ship hooks or scripts; their README says how to turn them on. Nothing is enabled by copying.

For prompt hooks, the shared helper `hooks/lib/is-real-user-prompt.mjs` (see [hooks/lib/README.md](hooks/lib/README.md)) tells whether a person typed the prompt and fails open. It skips side effects only on explicit non-user signals (`source`: `poll_event`, `sdk`, `system`, `loop_wakeup` or `schedule_wakeup`; non-empty `origin.kind` other than `composer` or `bridge`; `isMeta: true`); it never blocks or drops a prompt, and never reads prompt text. It is meant to be vendored (copied), not used as a skill.

## Tests

```bash
node --test $(find . -type f -name '*.test.mjs')
```

## Versions

The plugin version lives in `.claude-plugin/plugin.json`. A pull request that changes anything under `skills/` raises it (CI checks), and every new version on `main` gets a `v<version>` tag.

## License

MIT for the own skills (see `LICENSE`). Upstream skills keep their authors' licenses, named in the table and in their folders.
