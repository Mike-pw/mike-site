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

I wanted to build WordPress plugins without it becoming a second job. The usual answer in 2026 is "use AI agents", and the usual failure is a person sitting in a chat window all day approving things. I wanted the opposite: a system where my part is reading one brief in the morning and saying yes or no to a handful of decisions, and where everything else is either a script or a reviewed pull request.

## How it works

**The control plane is scripts, not agents.** Models run only where a decision needs judgement.

- **Checks before chat.** If a script can decide it, a model never sees it.
- **Agents do three jobs.** Turn a spec into issues, write the code, review the pull request.
- **Real tools.** MCP servers for browser DevTools and console logs, Cloudflare logs and Search Console.
- **Tested like real sites.** Every PHP and WordPress version from oldest supported to trunk; MySQL, MariaDB, Redis and low-memory hosts nightly.
- **Rules are code.** Rulesets and required checks, not prompts.
- **Authority by risk.** Content merges itself, code waits for review, guardrail changes wait for me.
- **Fix once.** Shared GitHub Actions workflows live in one public repo ([`ci`](https://github.com/Performant-Web/ci)), pinned in every plugin.
- **GitHub is the ledger.** Issues, labels and pull requests are the queue and the audit log.
- **Adaptive Effort.** Start on the cheapest model and escalate by rule; watch cost per merged pull request.
- **Measure, don't guess.** Numbers come from logs, never from AI estimates.

## How a change flows

1. I approve a **spec** (one label on an issue). That is the last time a person is required.
2. A **planner** run breaks the spec into issues with the decisions already made.
3. A Cloudflare Worker fires **developer runs** on a schedule. Each run picks the oldest ready issue, writes the failing test first, and opens a pull request with auto-merge on.
4. **CI** and the **risk gate** run on the pull request.
5. A **reviewer** app reads the diff against the issue and the spec, and approves or asks for changes.
6. **Alarms** every half hour and a **daily brief** in one pinned document tell me what happened.

## What my day looks like

One pinned document each morning: alarms, what needs me, what shipped, what's in flight, traffic, spend. Most days "needs me" is empty. Once a week I label a few `.github/` changes and read a scorecard. New plugins start with a spec I approve; everything after that is the pipeline.

The plugins themselves have no AI, no telemetry and nothing off-site. Built with AI. Shipped without it.
