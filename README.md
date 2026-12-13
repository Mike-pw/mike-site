# mike-site

Personal site for Mike Noel. Plain HTML, CSS and a little vanilla JavaScript: no framework, no build step, no npm dependencies.

Production: https://mikenoel.dev (custom domain on the `mike-site` Pages project; https://mike-site-62k.pages.dev also serves it)

## Structure

```
index.html            Home
about.html            About
resume.html           Resume (HTML) — PDF at /Mike-Noel-Resume.pdf
404.html              Not found page (Cloudflare Pages serves it automatically)
projects/             Project list and case studies (one HTML file each)
css/styles.css        All styles (custom properties for color, spacing, type)
js/theme.js           Light/dark theme toggle (the only script)
images/               favicon.svg, apple-touch-icon.png, share.png (1200×630)
md/                   Markdown copies of each page for AI crawlers
sitemap.xml, robots.txt, llms.txt
_headers              Cloudflare Pages security headers (CSP etc.) and caching
```

The shared header and footer are copied into each page by hand. When you change one, change it in all seven HTML files.

## Run locally

Use Cloudflare's local Pages server so pretty URLs (`/projects/campfire`), `_headers` and the 404 page behave exactly as in production:

```sh
npx wrangler pages dev . --port 8788
```

Then open http://localhost:8788. (A plain static server such as `python3 -m http.server` also works, but only with `.html` URLs.)

## Deploy

Hosted on Cloudflare Pages. No build command; the output directory is the repo root.

```sh
npx wrangler login            # once
./deploy.sh
```

`deploy.sh` copies the site to a temp folder and deploys that, leaving out dotfiles, `README.md`, `deploy.sh` and drafts.

### Drafts

Start a file or folder name with `_` to keep it off the live site and out of git (see `.gitignore`), e.g. `md/projects/_sitesignals.md`. Drafts live only on this machine. To publish, drop the `_`. (`_headers` is the one exception: it's Cloudflare config, so it is committed and always deploys.)

### Site URL

Canonical URLs, Open Graph tags, JSON-LD, `sitemap.xml`, `robots.txt`, `llms.txt` and `md/` all use `https://mikenoel.dev`. If the domain changes, replace it everywhere:

```sh
grep -rl 'mikenoel.dev' . | xargs sed -i '' 's#mikenoel.dev#NEW-DOMAIN#g'
```

## Theme

CSS follows the system light/dark setting by default. `js/theme.js` loads in `<head>` (on purpose, without `defer`) so a saved choice applies before first paint, and adds a `js` class that reveals the toggle button. With JavaScript off, the button stays hidden and the system theme is used.

## Content placeholders

Anything Mike still needs to supply is marked with `TODO:` and highlighted on the page (`.todo` class). Find them all with:

```sh
grep -rn "TODO:" --include=*.html .
```

## Checks

- W3C HTML validator: https://validator.w3.org/nu/ (all pages pass with no messages)
- Lighthouse on Home and a case study, mobile and desktop, targeting 100 in all four categories:

  ```sh
  npx lighthouse http://localhost:8788/ --view
  ```

## Ground rules

- Plain HTML/CSS/JS only. Ask before adding any dependency or tool.
- No former-employer IP (code, internal screenshots, metrics, customer names).
- No third-party scripts, trackers or cookies. The CSP in `_headers` only allows same-origin resources.
- No secrets in the repo.
