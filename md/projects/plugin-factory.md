---
title: "A plugin factory that runs while I'm not looking"
summary: "How I run a plugin factory with scripts doing the work, AI used only for judgement, and about ten minutes of my day."
date: 2026-12-13
status: live
repos:
  - https://github.com/Performant-Web/ci
  - https://github.com/Performant-Web/performant-cron-manager
links:
  - https://performantweb.com
tags: [automation, github-actions, cloudflare-workers, ai-agents, wordpress]
---

# A plugin factory that runs while I'm not looking

**Search phrase this answers:** "run a software company with AI agents and GitHub Actions"

## The problem

I wanted to build WordPress plugins without it becoming a second job. The usual answer in 2026 is "use AI agents", and the usual failure is a person sitting in a chat window all day approving things. I wanted the opposite: a system where my part is reading one brief in the morning and saying yes to a handful of decisions, and where everything else is either a script or a reviewed pull request.

## How it works

One choice shapes the whole system: **the control plane is scripts, not agents.** No agent supervises another agent, and models run only where a decision needs judgement.

- **Checks before chat.** If a script can decide it, a model never sees it. AI does three jobs: turning an approved spec into issues, turning one issue into one pull request, and reviewing that pull request. CI, merging, alarms and the daily brief are all scripts.
- **Give the agents real tools.** Developer runs have MCP servers for browser DevTools, so an agent can load the plugin in a real browser and read the console logs. There are also tools for reading Cloudflare logs and Search Console data.
- **Test on what real sites run.** Every pull request runs lint, unit and end-to-end tests, WordPress's own Plugin Check and a query budget, across PHP and WordPress versions from the oldest supported to trunk. A nightly run adds MySQL 8.0 and 8.4 alongside MariaDB, a Redis object cache and a low-memory host.
- **Rules are code or they aren't rules.** A prompt that says "never push to main" is a wish; a ruleset is a fact. The guardrails are rulesets, required checks and a gate that reads the files a pull request touches.
- **Authority by risk, not by role.** Content merges itself, code waits for the reviewer, and anything that defines the guardrails (workflows, rulesets, dependencies, uninstall code) waits for me.
- **Fix once, never thirty times.** The checks live in one public repo ([`ci`](https://github.com/Performant-Web/ci)) and every plugin repo calls them at a pinned commit. When a rule changes, it changes in one place.
- **The ledger is GitHub.** Issues, labels, pull requests and the Actions API are the state, the queue, the audit log and the metrics source. No new database, no new UI.
- **Cheapest model first.** The cheapest model is the floor, and moving up to a bigger one is a rule. Cost per merged pull request is the number I watch.
- **Measure, don't guess.** AI is bad at guessing how long things take, so nothing depends on its estimates. Every script logs what it did as one line, and the numbers in the daily brief come from those logs.

## How a change flows

1. I approve a **spec** (one label on an issue). That is the last time a person is required.
2. A **planner** run breaks the spec into issues with the decisions already made.
3. A Cloudflare Worker fires **developer runs** on a schedule. Each run picks the oldest ready issue, writes the failing test first, and opens a pull request with auto-merge on.
4. **CI** and the **risk gate** run on the pull request.
5. A **reviewer** app reads the diff against the issue and the spec, and approves or asks for changes.
6. **Alarms** every half hour and a **daily brief** in one pinned document tell me what happened.

## What my day looks like

One pinned document at 08:38: alarms, what needs me, what shipped, what's in flight, traffic, spend. Most days "needs me" is empty. Once a week I label a few `.github/` changes and read a scorecard. New plugins start with a spec I approve; everything after that is the pipeline.

The plugins themselves have no AI, no telemetry and nothing off-site. Built with AI. Shipped without it.
