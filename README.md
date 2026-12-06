# Phani Kumar — Portfolio

A portfolio for Vinnakota Phani Kumar, a Computer Science undergraduate building full-stack applications, data tools and connected systems.

## Design

A work-first editorial interface using warm ivory `#F6F3EC`, charcoal `#202522` and forest `#315C46`. Forest is reserved for actions, focus, selected states and emphasis. Space Grotesk and IBM Plex Mono load locally; Georgia supplies selected serif emphasis. Content is capped at 1280px with fluid gutters and deliberate 2–6px radii.

The page follows **Hero → Featured work → More projects → About & capabilities → Background → Contact**.

- **Hero:** concise positioning, work/résumé links and a bespoke Three.js kinetic iris made from curved ceramic/enamel vanes. Scroll to unfold and rotate it, drag or use arrow keys to rotate, and reset with Home. Studio environment reflections, physical materials, smooth geometry and adaptive supersampling refine the finish. The portrait and all open/pause/reset buttons are removed.
- **Featured work:** Mentora, Syllabus AI and docviewer in alternating copy/preview rows. Mentora uses its actual public-entry screenshot; Syllabus AI and docviewer use labelled workflow illustrations, not product screenshots.
- **More projects:** the other four projects in a compact ruled directory. All seven appear by default and category filters remain available.
- **About & capabilities:** an introduction, social/résumé links and visible Build, Data, Cloud & DevOps and Applied AI groups with project links—no skill tabs or proficiency meters.
- **Background:** education, certifications and awards consolidated into one section.
- **Contact:** direct email and copy action first, with an optional form inside a closed native disclosure.

Case-study dialogs retain technology stacks, confirmed roles, source links and limitations. Landing copy uses one-line descriptions and short status labels; longer engineering notes are expandable. Screenshot galleries preserve original image colors and captions. The responsive layout stacks featured rows on tablets and collapses supporting columns on small screens.

GSAP ScrollTrigger adds reversible 3D tilt/parallax to clickable project previews as they pass through view. It also drives iris expansion/rotation and a separate fixed Three.js background: layered forest/charcoal contours rotate and shift with page scroll behind the content. Scrolling stays native: no pinning, snapping or hidden entrance content. There is no autoplay rotation; motion follows scroll/pointer/keyboard input and the iris render loop stops when interpolation settles. Live reduced-motion preferences disable animation and keep still artwork.

The hero and background scenes are lazy-loaded independently of the page. Hero rendering stops offscreen; both scenes stop drawing while the document is hidden. Static SVG artwork is used if WebGL is unavailable. Hero buffers use a device-aware cap of 3× pixel ratio, 3840px on the longest side and 8.29 million pixels; mobile and background budgets are smaller. This supports crisp high-resolution rendering without forcing a 4K buffer on every device, and is not a claim of measured 4K display quality. Touch users retain normal vertical scrolling. Menus, case studies and the résumé preview use viewport portals with keyboard handling and focus restoration. Galleries use manual controls rather than autoplay.

## Development

- Node.js 22.23.3 (see `.nvmrc`) and npm 10+
- React 18, TypeScript, Vite 6, Three.js, GSAP and Lucide
- Run `npm ci`, then `npm run dev`
- Open `http://localhost:5173`

## Checks and production

Available local commands:

```sh
npm run typecheck
npm test
npm run build
npm run test:server
```

The interaction test sources cover project filtering and proof links, visible capabilities, contact disclosure and clipboard feedback, hero fallback/reduced-motion/keyboard behavior, evidence galleries, navigation and dialog/résumé focus behavior. Their presence is not a claim that the suite has been run for a particular change. The current redesign delivery excludes audits and E2E tests at the user's request.

The build runs TypeScript checking and writes static assets plus gzip and Brotli variants to `dist/`. Run `npm start` for the production server; its default port is 5173 and can be overridden with `PORT`. The server supports asset caching, conditional requests and PDF byte ranges. Static hosts can also serve `dist/` directly.

GitHub Pages uses separate build/upload and deployment jobs in `.github/workflows/deploy.yml`. Deployment waits for a successful build and consumes the explicitly named `github-pages` artifact using the v5 Pages actions.

## Content

Edit content in `src/data/portfolio.ts`. All seven projects remain available, including genuine demo/prototype/source limitations. `ProjectVisual` supplies labelled conceptual illustrations where screenshots are unavailable; public screenshots live in `src/assets/projects/`.

Replace `public/resume.pdf` to update the résumé. Update the canonical URL and social metadata in `index.html` when using a domain other than `https://phani-kumar.dev/`.

The primary section anchors are `top`, `work`, `about`, `background` and `contact`. The nested `more-work`, `expertise`, `education`, `credentials` and `achievements` anchors remain available.

## Contact

Without `VITE_FORMSPREE_ENDPOINT`, the optional form prepares a draft in the visitor's email app and explains that they must send it there. Configure that build-time environment variable with a Formspree endpoint for direct delivery. Labelled inputs retain content after failed submissions and are disabled while delivery is pending. The direct email link remains available without opening the form.

## Design sources

`src/styles/tokens.css` defines semantic tokens and `src/styles/portfolio.css` is the application stylesheet. Design decisions are recorded in `.21st/design.json` and `.21st/DESIGN.md`.
