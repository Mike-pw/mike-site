---
title: "A software factory that runs while I'm not looking"
summary: "How I run a one-person WordPress plugin company with scripts doing the work, AI used only for judgement, and about ten minutes of my day."
date: 2026-12-13
status: live
repos:
  - https://github.com/Performant-Web/ci
  - https://github.com/Performant-Web/performant-cron-manager
links:
  - https://performantweb.com
tags: [automation, github-actions, cloudflare-workers, ai-agents, wordpress]
---

# A software factory that runs while I'm not looking

**Search phrase this answers:** "run a software company with AI agents and GitHub Actions"

## The problem

I wanted to build and sell WordPress plugins as a one-person company, without it becoming a second job. The usual answer in 2026 is "use AI agents", and the usual failure is a person sitting in a chat window all day approving things. I wanted the opposite: a system where my part is reading one brief in the morning and saying yes to a handful of decisions, and where everything else is either a script or a reviewed pull request.

## The rule that shaped it: checks before chat

AI is used in exactly three places: a planner that turns an approved spec into well-specified issues, a developer run that turns one issue into one pull request, and a reviewer that reads the pull request against the issue. Everything else is deterministic: CI, a risk gate that decides who must approve what from the files a PR touches, auto-merge, alarms, a daily brief, Dependabot. If a step doesn't need judgement, it doesn't get a model.

The second rule follows from the first: **fix once, never thirty times.** The checks live in one public repo ([`ci`](https://github.com/Performant-Web/ci)) and every plugin repo calls them at a pinned commit. When a rule changes, it changes in one place.

## How a change flows

1. I approve a **spec** (one label on an issue). That is the last time a person is required.
2. A **planner** run breaks the spec into issues with the decisions already made, labelled `ready`.
3. A Cloudflare Worker fires **developer runs** on a schedule (two slots an hour per repo). A run picks the oldest `ready` issue, writes the failing test first, builds inside a pinned dev image, runs the full check suite locally, and opens a PR with auto-merge on.
4. **CI** runs lint, unit and end-to-end tests, WordPress's own Plugin Check, and a query budget.
5. A **risk gate** reads the files changed: content merges itself; code waits for the reviewer; anything that defines the guardrails (workflows, rulesets, dependencies, uninstall code) waits for me.
6. A **reviewer** app reads the diff against the issue and the spec and approves or asks for changes. Approval from the reviewer app is the only approval the gate accepts for code; a label from a person's account on the agent's behalf doesn't count.
7. **Alarms** (scripts, every half hour) and a **daily brief** rendered into one pinned document are how I find out what happened.

## What it did on its first full day

12 December 2026, the first day four repositories ran in parallel:

- 61 developer runs, 61 green, across four plugin repos.
- 18 pull requests opened by the runners against 18 issues.
- Across the whole organisation that week: 258 merged pull requests (6–12 December), almost all of them produced by Claude Code on my laptop while the factory was being built; the runners' share is what I'm measuring from here.
- The reviewer's approvals didn't count for most of the day. Two bugs: a secret named one way in the org and another way in the workflow, and a check that required a field GitHub never sends for app tokens. Both were found from the logs, fixed in two-line PRs, and the backlog of approved PRs merged itself within two hours. The system's first real test was of its own gate, and the gate held: nothing merged that shouldn't have.

[Add: merged PRs per repo in the first full week; runs per 1% of the usage meter; days to the first installable version of each new plugin.]

## What my day looks like

One pinned document at 08:38: alarms, what needs me, what shipped, what's in flight, traffic, spend. Most days "needs me" is empty. Once a week I label a few `.github/` changes and read a scorecard. New plugins start with a spec I approve; everything after that is the pipeline.

## What I'd tell someone building one

- Decide what a model is *for* before you give it anything. Ours is for judgement; it never touches a merge button.
- Make the guardrails code, not prompts: rulesets, required checks, a gate that reads files. A prompt that says "never push to main" is a wish; a ruleset is a fact.
- Test the integration layer with the real thing. Both day-one bugs were in places the tests faked.
- Log everything a script does as one line; the brief is just those lines, rendered.

Built with AI. Shipped without it.
