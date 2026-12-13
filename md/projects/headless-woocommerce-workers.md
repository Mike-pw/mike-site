---
title: "Headless WordPress and WooCommerce on Cloudflare Workers, without losing the store"
summary: "A Next.js starter for a WordPress + WooCommerce site on Cloudflare Workers, with one firm line: the store stays in WordPress."
date: 2026-12-13
status: live
repos:
  - https://github.com/Performant-Web/headless-wp-starter-next
tags: [nextjs, wordpress, woocommerce, cloudflare-workers, headless]
---

# Headless WordPress and WooCommerce on Cloudflare Workers, without losing the store

**Search phrase this answers:** "headless WooCommerce Next.js Cloudflare Workers starter"

## The problem

Headless WordPress projects usually die in one of two ways. Either the front end rebuilds cart, checkout and accounts and spends a year chasing WooCommerce's edge cases, or the content team loses previews and the ability to publish without a developer. I wanted a starter that avoids both, for small shops that want a fast site and still want WordPress to be WordPress.

## The one firm rule

**The line with WordPress.** Logins, cart, checkout, payments, orders and customer data stay on WordPress. The Next.js site renders catalogue and content, and hands the visitor to WooCommerce for anything involving money. Moving any of that across is the site owner's decision, never an implementation detail. It's written into the repository's instructions for anyone, person or agent, who changes it.

## What's in the starter

- **Next.js App Router, TypeScript, deployed to Cloudflare Workers through OpenNext.** No servers, free tier for small shops, edge-cached pages.
- **One module that talks to WordPress** (`lib/wp/`). Pages and components only ever see the site's own types; a WordPress-side change is fixed in one mapping file.
- **SEO from one source.** Titles, sitemap entries, feeds and JSON-LD are all built from the same content objects, so they can't disagree.
- **Draft previews** through a preview secret, so editors see unpublished content on the real site.
- **Demo mode.** `npm run dev:demo` runs the whole site from sample content with no WordPress at all. It's how CI tests it, and how someone evaluates it in five minutes.
- **A brand config** that holds every brand-specific value, so the starter is a template, not a fork.

## Decisions worth explaining

- **REST, not GraphQL.** WooCommerce's Store API and the WordPress REST API are already there, versioned and maintained. One fewer plugin on the WordPress side, one fewer schema to keep in sync.
- **Fixtures are real responses.** When WordPress or WooCommerce returns something surprising, the real response goes into `tests/fixtures/wp` and the test runs against it. The fixtures look like what real sites send because they are.
- **Boring first.** A new npm package needs a reason in the pull request. Most things the platform already does.

## Who it's for

Small shops and agencies that want the speed and hosting cost of a static-feeling site without rebuilding commerce, and who want the content team to keep working in WordPress. It's also the base for [a mini-factory](./01-software-factory.md): the same CI and agent loop that runs my plugins can run a client site from this starter.

[Add: first client site built from it; Lighthouse and Core Web Vitals before and after; hosting cost per month.]

## What I'd tell someone starting one

Write the line with WordPress down before you write code. Every headless project I've seen go wrong lost that line one small, reasonable decision at a time.
