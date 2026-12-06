# Delusional rewrite (opt-in planning step)

Rewrites a task prompt into an ambitious but verifiable version. It belongs to planning, after the sharpen rewrite and before any work starts. This file stands alone: with plain Claude Code or Codex, ask the agent to read it and apply it to a task.

## When

Answer three questions about the task. Rewrite only when all three are yes:

1. Can the goal be stated as "find ALL X" (invariants, bugs, edge cases, security gaps, latency causes)?
2. Is there an objective proof that cannot be faked (a mutant that must be caught, a counterexample, a benchmark, a test that must fail first)?
3. Would a plain "do some X" prompt be easy to tick off without real value?

Usually yes: test audits, bug hunting, hardening, experiments, research. Usually no: features, refactors, fixes with a clear repro, small changes. Any no: skip the step and say nothing about it.

Override: the user can force it on (`--delusional`, or "be delusional") or off (`--no-delusional`); an override skips the three questions. A forced-on rewrite whose proof is weak says so in the honest ceiling.

## Rewrite

The rewritten prompt always contains:

- **Ceiling goal:** "all X", never "more X".
- **Proof per item:** each claimed X comes with its unfakeable proof (the mutant it kills, the counterexample, the benchmark number, the test that failed before the change).
- **Honest ceiling:** a list of what could not be done and why, instead of a silent gap or a faked result.
- **End to end:** check each property through the real CLI or entry point on a real repo too, not only through internal functions.

Show the three answers and the rewritten prompt to the user and wait for approval before using it. The user may approve, edit or reject it; rejected means the sharpened prompt runs as it was.

## Why

On one A/B (n=1, a test audit of an orchestration CLI), the delusional prompt found 41 real property tests against 0, and 1 real counterexample. It also cost about 3x as much, made more false claims (6 against 4), and lost on the CLI and git-heavy files (19/39 against 26/39 mutants caught) because it tested internals only. Hence the end-to-end line and opt-in only.

Credit: the idea is from poteto ([post](https://x.com/poteto/status/2126754224843473374)) and Dan McAteer's [be-delusional skill](https://raw.githubusercontent.com/DannyMac180/skills/main/be-delusional/SKILL.md).

## Examples

**Yes.** Task: "add some tests for the config parser". All X: every accepted and rejected input form. Proof: mutants of the parser that a test must kill. Easy to fake: yes, five happy-path tests tick it off. Rewrite:

```
Find every behaviour of the config parser (accepted forms, rejected forms, defaults, precedence) and pin each with a test.
Proof: run a mutation pass on src/config/; every surviving mutant is either killed by a new test or listed with the reason it is equivalent.
List what you could not cover and why.
Also run each property through the real CLI on a real repo's config file, not only through parse().
```

**No.** Task: "add a --json flag to the status command". It is a feature, not a "find all X"; the proof is the flag's output, and "do some" does not apply. Skip; the sharpened prompt runs as it is.
