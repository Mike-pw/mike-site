# SiteSignals

A Search Console MCP server you host yourself. Your agent reads your search data, and nothing passes through a third party.

- Status: in progress (Search Console works; not on npm yet)
- Stack: TypeScript, MCP, Cloudflare Workers, Search Console
- Repo: https://github.com/Performant-Web/sitesignals
- Author: Mike Noel

## The problem

There is no official Search Console MCP server from Google, and the community ones come in two kinds. Local ones stop when the terminal closes, so they don't work from claude.ai, your phone or a scheduled agent. Hosted services keep running, but your traffic data goes through someone else's server and someone else's Google app.

## The idea

Deploy it once under your own account with your own credentials. Nothing passes through a third party, it's always on, it works from every client, and it runs on the free tiers.

Then you can ask your agent "why did this page drop in March?" and get an answer from your own data, with no dashboard open and no CSV export.

## How it works

- **A core that runs anywhere.** TypeScript against Web standard APIs only, so the same code runs on Cloudflare Workers, Node, Bun and Deno. A lint rule fails the check if that slips.
- **Two entries, one core.** A hosted server with GitHub sign-in that lets exactly one login in, and a local `npx` program for the desktop clients.
- **Thin pass-through tools.** Each tool takes the API method's own fields and returns Google's answer as it came. Three conveniences on top (`compare_periods`, `page_history` and `top_movers`) are arithmetic over the same call, never opinions.
- **Read-only by default.** Submitting a sitemap needs an explicit confirm every time, and deleting one is off unless the deployment turns it on.

## Hard problems

### Search Console refused the new service account

- Problem: Adding the service account to a Search Console property failed with "email not found", a Google-side bug with service accounts created since April 2026.
- What I did: Let the account verify the site itself through the Site Verification API with a DNS TXT record, so it becomes a verified owner without the "Add user" step. That is now a script in the repo.

## Where it is now

Search Console is wired up and working. The rest is planned but not built yet:

- Modules for Google Analytics 4, CrUX and PageSpeed.
- A guided installer, to cut setup from about 90 minutes by hand to about ten.
- Publishing to npm.
