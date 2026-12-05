# Steven Tabango’s interactive portfolio

A static Next.js and Once UI portfolio with a terminal homepage and native mascot. Explore with slash commands or follow **Browse portfolio** to indexable portfolio and project pages. Command history stays in memory for the current visit.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For the production export:

```sh
npm run build
npm run preview
```

The build writes to `out/`. The preview serves that directory at [127.0.0.1:4173](http://127.0.0.1:4173).

## Verify

```sh
npm run lint
npm run format:check
npm run typecheck
npm test
npx playwright install chromium
npm run build
npm run test:e2e
```

Playwright covers Chromium desktop and mobile emulation. Set `CHROMIUM_PATH` to use an installed Chrome executable. The browser suite also verifies static navigation with JavaScript disabled and runs axe checks on the initial terminal and inline project details.

## Maintain the content

Edit [portfolio.ts](src/content/portfolio.ts) for profile information, projects, experience, skills, current work, and contact. Project slugs are public URLs. Add any approved screenshots under `public/` and supply their dimensions and useful alt text in the project record. Edit [commands](src/lib/commands/index.ts) to update command aliases and completion behavior.

The initial profile and project descriptions draw on first-party public material. [GitHub profile](https://github.com/zbango) · [Profile README](https://github.com/zbango/zbango/blob/main/README.md) · [Zeus Gym](https://github.com/zbango/gym-saas) · [Yahuar Kart](https://github.com/zbango/yahuar-kart)

Content still needed:

- Publishable employment history and achievements.
- Mentoria and Code Factory case studies and verified public links.
- Approved Zeus Gym screenshots and any public demo.
- A dated update on current work, research, and learning.

## Deploy on Netlify

The [production portfolio](https://steven-tabango.netlify.app/) is hosted on the [steven-tabango Netlify project](https://app.netlify.com/projects/steven-tabango). The first production deploy used the static export from commit `a648c48`.

To publish a new version from a signed-in Netlify CLI:

```sh
SITE_URL=https://steven-tabango.netlify.app npm run build
netlify deploy --site steven-tabango --prod --dir out --no-build
```

To enable continuous deployment or configure a custom domain:

1. Link [zbango/website](https://github.com/zbango/website) to the existing Netlify project and select `main` as the production branch. The included [netlify.toml](netlify.toml) sets Node.js 24, runs `npm run build`, and publishes `out/`. [Netlify Git deployment guide](https://docs.netlify.com/start/quickstarts/deploy-from-repository/)
2. Verify the homepage, a direct project URL, `/robots.txt`, and `/sitemap.xml` on the production URL. Build metadata uses Netlify’s site URL by default. To specify a canonical origin explicitly, set `SITE_URL` to the production HTTPS origin in the build environment. Use the same variable locally to verify absolute URLs. [Netlify build environment variables](https://docs.netlify.com/build/configure-builds/environment-variables/)
3. Once a domain is available, add it under **Domain management → Production domains**. Apply the DNS records Netlify shows, set the primary domain, and verify the managed HTTPS certificate. Update `SITE_URL` if it is set, then trigger a fresh build. [Custom DNS](https://docs.netlify.com/manage/domains/configure-domains/configure-external-dns/) · [HTTPS](https://docs.netlify.com/manage/domains/secure-domains-with-https/https-ssl/)

The portfolio uses the MIT-licensed Once UI Core package with an original layout. [Once UI licensing](https://once-ui.com/license-agreement)

See the [V3 review](docs/v3/review.md) for the terminal screenshots and verification. The [implementation report](docs/implementation-report.md) records the original milestones.
