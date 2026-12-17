# Mike Noel — Resume

Software developer who builds reliable systems to automate the routine: web platforms, API integrations and workflow automation. Most recently the sole developer of LinearB's marketing platform, after 13 years of QA and regulatory compliance in medical physics. Fully remote since 2023, based in Canada.

PDF: https://mikenoel.dev/Mike-Noel-Resume.pdf

## Experience

### LinearB (Canada)

**Senior Web Developer, Marketing** · May 2025 – present
- Architected a 1,300-page headless Next.js site with perfect Core Web Vitals; led its redesign from AI-built prototypes to production React components.
- Built a production MCP server (OAuth, 30+ tools) connecting AI agents to the CMS, Search Console and Vercel logs, with role-based access, human-approved writes and audit logs.
- Served a markdown copy of every page for AI search.
- Built scheduled QA that simulates real user flows in a headless browser (Playwright).
- Built a single validated lead pipeline for every form, with Marketo API integration, enrichment, spam protection and demo booking.
- Reduced operating costs by auditing hosting and vendor tools and moving to leaner options.

**Web Developer** · Dec 2023 – May 2025
- Owned the marketing site and headless CMS (Strapi, GraphQL).
- Built flicker-free A/B testing for the static site, using edge middleware to serve page variants.

**Contract Web Developer** · Jul 2023 – Dec 2023

### Abnormal AI (Canada) — Contract Web Developer · Oct 2022 – Dec 2023
- Rebuilt the careers page with live API-driven job listings, department filters and pagination.
- Built global site search with Elasticsearch.
- Built SEM landing pages; fixed indexing and canonical issues with an SEO consultant.

### Freelance & Contract Work (Canada) — Web Developer, part-time · Jan 2020 – Dec 2023
- Added JWT authentication and fixed performance issues in an embedded Shopify app.
- Built sign-up, login and password-reset flows for an indie game platform.
- Led the rebuild of an international e-commerce site (WordPress, WooCommerce).

### CancerCare Manitoba (Canada)
Radiation Safety Officer · Nov 2016 – Dec 2023; Medical Physics Associate · May 2010 – Dec 2023
- Ran QA and calibration on CT scanners and linear accelerators to strict treatment tolerances.
- Analyzed equipment data for clinical staff; diagnosed faults through systematic troubleshooting.
- Oversaw the radiation safety program for a licensed nuclear facility: compliant and inspection-ready.

## Projects

- **Plugin Factory** (GitHub Actions, Cloudflare Workers, AI agents, WordPress/PHP): Built a pipeline that takes WordPress plugins from an approved spec to merged pull requests, with about ten minutes of my time a day. Scripts run the control plane; agents only plan, write code and review, with tests written first and merges gated by CI and risk rules. Shared GitHub Actions test every PHP and WordPress version, MySQL, MariaDB and Redis nightly; a daily brief reports alarms and spend. https://mikenoel.dev/projects/plugin-factory
- **Carapace CMS** (TypeScript, MCP, Cloudflare Workers/Pages/R2, npm): Published a CMS to npm: talk to an LLM and get a live page in full HTML, with every change versioned in git. Hosted MCP server on Cloudflare Workers with GitHub OAuth, role-based access and an HTML allowlist. https://mikenoel.dev/projects/carapace-cms
- **sitesignals** (TypeScript, MCP, Cloudflare Workers, Search Console API): Self-hosted MCP server that gives AI agents Search Console data, with nothing passing through a third party. One web-standard TypeScript core runs on Cloudflare Workers, Node, Bun and Deno; read-only by default. https://mikenoel.dev/projects/sitesignals
- **Campfire** (Web + Android, JavaScript, WebRTC, Vite, Cloudflare Pages): Encrypted messenger where phones connect directly and every contact is verified in person by QR code. Secret-ballot polls, friend-based account recovery and offline delivery; 324 tests. https://mikenoel.dev/projects/campfire

## Technical skills

- Languages: TypeScript, JavaScript, Python, PHP, HTML/CSS, GraphQL
- Frameworks: React, Next.js, Node.js, Vite, Tailwind CSS, Chakra UI
- Platforms and tools: Vercel, Cloudflare Workers, Pages and R2, Git, GitHub Actions, GitLab, CI/CD, Playwright, Vitest, Elasticsearch, Algolia, Figma
- CMS and integrations: MCP, REST APIs, OAuth, Marketo API, Google Tag Manager (GTM), Strapi, Craft CMS, WordPress, Plasmic
- Practices: system architecture, workflow automation, access control, AI-assisted development, threat modeling, software testing, quality assurance, regulatory compliance, A/B testing, technical SEO

## Education and certifications

- Bachelor of Science, Physics (Minor in Mathematics), Brandon University, 2010
- MITx: Introduction to Computer Science and Programming in Python, 2018
- Radiation Safety Institute of Canada: Radiation Safety Officer (RSO-1), 2016
