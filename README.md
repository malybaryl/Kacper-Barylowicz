# Kacper Baryłowicz, B.Eng. — Portfolio v3.0

[![Live Site](https://img.shields.io/badge/Live_Site-malybaryl.github.io-10B981?style=for-the-badge)](https://malybaryl.github.io/Kacper-Barylowicz/)
[![Astro 5](https://img.shields.io/badge/Astro-5-BC52EE?style=for-the-badge&logo=astro&logoColor=white)](https://astro.build/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![WCAG 2.2 AA](https://img.shields.io/badge/WCAG_2.2-AA-2563EB?style=for-the-badge)](https://www.w3.org/TR/WCAG22/)

Personal engineering portfolio of **Kacper Baryłowicz, B.Eng.** — Junior QA Engineer at CKSource (CKEditor), focusing on QA Automation / SDET, DevOps & Cloud infrastructure, and practical AI workflows.

**Live site:** [https://malybaryl.github.io/Kacper-Barylowicz/](https://malybaryl.github.io/Kacper-Barylowicz/) (Polish at `/` and English at `/en/`)

---

## Screenshots

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/v3-dark-desktop.png" alt="Portfolio v3.0 Dark theme on desktop" width="100%" />
      <br />
      <sub><strong>Desktop — Dark Theme</strong> (1440×900)</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/v3-light-desktop.png" alt="Portfolio v3.0 Light theme on desktop" width="100%" />
      <br />
      <sub><strong>Desktop — Light Theme</strong> (1440×900)</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/v3-mobile.png" alt="Portfolio v3.0 Dark theme on mobile viewport" width="280" />
  <br />
  <sub><strong>Mobile — Portrait</strong> (390×844)</sub>
</p>

---

## Evolution (`v1 → v2 → v3`)

Versions **v1.0** and **v2.0** were written completely by hand without AI. Version **v3.0** is an intentional step forward: combining years of hands-on coding fundamentals, architecture instincts, and QA habits with modern AI tools.

| Version | Period | Approach & Stack | Branch | Preview |
| :--- | :--- | :--- | :--- | :---: |
| **v1.0** | 2024–2025 | Hand-coded without AI — vanilla HTML, CSS, and JavaScript static site | [`version-1.0`](https://github.com/malybaryl/Kacper-Barylowicz/tree/version-1.0) | <img src="docs/screenshots/v1-legacy.png" alt="Portfolio v1.0 legacy screenshot" width="240" /> |
| **v2.0** | 2025 | Hand-coded without AI — Bootstrap 5, OOP JavaScript, JSON i18n, dark mode | [`new-version-2.0`](https://github.com/malybaryl/Kacper-Barylowicz/tree/new-version-2.0) | <img src="docs/screenshots/v2-legacy.png" alt="Portfolio v2.0 legacy screenshot" width="240" /> |
| **v3.0** | 2026 | Craft + AI tools — Astro 5, TypeScript, Tailwind CSS v4, GSAP/Lenis, WCAG 2.2 AA | [`master`](https://github.com/malybaryl/Kacper-Barylowicz/tree/master) | <img src="docs/screenshots/v3-dark-desktop.png" alt="Portfolio v3.0 screenshot" width="240" /> |

---

## Key Features

- **Bilingual PL / EN routes:** Static localized routes (`/` and `/en/`) with `canonical`, `hreflang`, sitemap, JSON-LD (`Person` & `ProfilePage`), and bot-safe first-visit language detection.
- **Dual Dark & Light themes:** Instant anti-FOUC theme switching with optional functional cookie persistence (`kb_theme`, `kb_motion`, `kb_a11y`, `kb_lang`) and zero third-party ad trackers.
- **3D morphing scroll stage & motion control:** Pure HTML5 Canvas 3D wireframe backdrop driven by scroll progress, paired with a 3-level motion toggle (`Full` / `Reduced` / `Off`) that respects `prefers-reduced-motion`.
- **Pipeline Run progress rail:** CI/CD-themed 8-stage section progress indicator (`01 checkout` → `08 deploy`) on desktop with a compact status bar on mobile.
- **22 audited projects (49 static pages):** Typed Astro 5 Content Collections powering bilingual project detail pages, lightbox image galleries, a custom engineering thesis architecture diagram, and tag-matched *Similar Projects*.
- **Technical articles:** Featured guides written for the Devesol blog with bespoke WebP cover artwork.
- **LinkedIn recommendations & reference letters:** Original LinkedIn endorsements with single-play card-hover GIF avatars (respecting motion preferences) alongside downloadable reference letters.
- **Accessibility & polish:** Floating WCAG 2.2 AA accessibility panel (font scaling, high contrast, Atkinson Hyperlegible dyslexia mode, forced link underlines, motion control), GDPR privacy & cookies policy, printable CV stylesheet (`print.css`), and a test-failed `404` page.

---

## Tech Stack

- **Framework:** [Astro 5](https://astro.build/) (static output, Content Collections, `@astrojs/sitemap`)
- **Language:** [TypeScript 5](https://www.typescriptlang.org/) (`astro check`)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`) + semantic CSS custom properties
- **Motion & 3D:** [GSAP](https://gsap.com/) + ScrollTrigger, [Lenis](https://lenis.darkroom.engineering/), pure Canvas 2D/3D projection (`morphStage3d.ts`)
- **CI/CD & Hosting:** GitHub Actions → GitHub Pages

---

## Project Structure

```text
.
├── .github/workflows/deploy.yml   # CI type-check, build, and GitHub Pages deploy
├── docs/screenshots/              # Legacy (v1, v2) and v3 desktop/mobile screenshots
├── public/
│   ├── docs/                      # Downloadable PL/EN CVs and reference letters
│   ├── img/                       # Optimized WebP assets, article covers, OG card
│   └── media/                     # Flow video accents and recommendation avatar assets
├── src/
│   ├── assets/                    # Source portrait image
│   ├── components/                # Shared UI chrome and homepage sections
│   ├── content/projects/          # 22 typed JSON project entries
│   ├── data/                      # Typed bilingual data modules (experience, skills, articles, etc.)
│   ├── i18n/ui.ts                 # UI dictionary (PL & EN) and social links
│   ├── layouts/BaseLayout.astro   # Meta, OG, JSON-LD, anti-FOUC bootstrap, layout shell
│   ├── pages/                     # PL (/), EN (/en/), project detail, privacy, 404, robots.txt
│   ├── scripts/                   # Progressive GSAP/Lenis pipeline engine and 3D canvas stage
│   ├── styles/                    # Tailwind v4 design tokens (global.css) and print.css
│   └── utils/                     # Base-path helpers, cookies, focus trap, project matching
├── astro.config.mjs
└── package.json
```

---

## Local Development & Build

Requires **Node.js 22+**.

```bash
# Install dependencies
npm ci

# Start local dev server (served under /Kacper-Barylowicz by default)
npm run dev

# Run TypeScript and Astro diagnostics
npx astro check

# Build production bundle for GitHub Pages (/Kacper-Barylowicz)
npm run build

# Build production bundle for a root domain (/)
SITE_BASE="" npm run build
```

---

## Deployment, Privacy & Accessibility

- **Deployment:** Every push to `master` runs `npx astro check` and `npm run build` in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), then deploys `dist/` to GitHub Pages.
- **Privacy:** No analytics scripts, no marketing pixels, and no third-party ad cookies. Only optional first-party functional cookies are stored when accepted via the cookie banner, and embedded YouTube players use `youtube-nocookie.com` with lazy loading.
- **Accessibility:** Designed to meet **WCAG 2.2 AA** with full keyboard navigation, skip links, visible focus rings, `≥ 44×44 px` touch targets, semantic landmarks, contrast-checked palettes, and user-controlled motion.

---

## Author & Links

**Kacper Baryłowicz, B.Eng.**

- **Portfolio:** [https://malybaryl.github.io/Kacper-Barylowicz/](https://malybaryl.github.io/Kacper-Barylowicz/)
- **GitHub:** [https://github.com/malybaryl](https://github.com/malybaryl)
- **GitLab:** [https://gitlab.com/malybaryl](https://gitlab.com/malybaryl)
- **LinkedIn:** [https://www.linkedin.com/in/kacperbarylowicz/](https://www.linkedin.com/in/kacperbarylowicz/)
- **Email:** [kacper.barylowicz@outlook.com](mailto:kacper.barylowicz@outlook.com)
