# Phani Kumar — Portfolio

A portfolio for Vinnakota Phani Kumar, a Computer Science undergraduate building full-stack applications, data tools and connected systems.

## Design

The opening section pairs a mountain landscape with condensed Anton lettering. Space Grotesk carries body copy and IBM Plex Mono labels project categories. All three fonts load locally. The page uses ivory `#F7F4EB`, charcoal `#191916` and vermilion `#F5441E`, with a darker red for text and focus on light surfaces. Content is capped at 1440px with fluid gutters.

The page follows **Hero → Featured work → More projects → About & capabilities → Background → Contact**.

- The **hero** introduces Phani and his full-stack AI work with a sequenced title entrance. The sun, transparent mountain print, birds, mist and foreground ridges move at separate depths as the visitor scrolls. Desktop pointer movement gently changes the camera angle. “View selected work” leads to the project section alongside links to GitHub, LinkedIn and email. The landscape switches to a separate crop at 700px and below.
- **Featured work** opens with Mentora, followed by Public Transport Demand Prediction and GoodFind. Each row shows an original illustrated cover, the problem, Phani’s contribution, the outcome and selected technologies. Hover or keyboard-focus the covers for a lifting graduation cap, moving bus with turning wheels, and swinging shopping tag.
- **More projects** pairs four original illustrations with the remaining case studies. All seven projects appear by default. Category buttons on larger screens and a native selector on phones filter the same list.
- **About** includes an interactive mountain lake, profile and résumé links, and a grouped toolkit with locally bundled technology logos and project examples for Build, Data, Cloud & DevOps and Applied AI. Product marks come from Devicon; engineering practices use Lucide symbols.
- **Background:** education and certifications followed by certificate-style award panels with original medal illustrations and links to the certificates.
- **Contact:** a layered sunset landscape closes the journey, with direct email and copy action first and an optional form inside a closed native disclosure.

Case studies keep the project title visible while visitors read the engineering notes, evidence and limitations. Each ends with a contact link that closes the dialog and moves focus to Contact. Dismissing a case study returns focus to its opener. On smaller screens, the project title, illustration, summary and links form a single column.

Case studies use the same original illustrations as the project list, with no product screenshots or gallery controls. Menus, case studies and the résumé preview use viewport portals with keyboard handling and focus restoration.

GSAP ScrollTrigger moves the suns in the project illustrations as visitors scroll. From Selected Work onward, a lightweight Three.js alpine journey scene follows the scroll position with layered ridges, water bands and a sunset transition. A thin line under the navigation tracks page progress, and reduced motion disables the scene and scroll-linked transforms.

A staggered introduction, perspective title reveals, tilting project covers, orbit lines around the interactive lake, sequenced toolkit entrances and medal reveals add motion throughout the page. Desktop project artwork responds to the pointer with a small perspective rotation. Phones use smaller scroll movements and omit pointer effects. GSAP handles scroll-linked UI motion while Three.js renders the alpine backdrop; both load progressively and clean up when motion is disabled.

Birds glide over both landscapes and mist drifts across the ridges. Faint elevation lines in the margins move with scrolling. In About, drag horizontally or use the arrow keys to move the sun and its reflection. Home and End move the sun to either end of the sky. Vertical touch scrolling remains available.

The header pause control stops automatic landscape and scroll animations for the current visit. With reduced motion enabled, the landscapes stay still and the pause control is hidden. Visitors can still move the sun manually. Landscape loops also pause offscreen and behind dialogs or the open mobile menu.

## Development

- Node.js 22.23.3 (see `.nvmrc`) and npm 10+
- React 18, TypeScript, Vite 6, GSAP and Lucide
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

The interaction tests cover the hero work link, featured illustrations and contributions, both category controls, project proof links, case-study contact navigation and focus restoration. They also cover capabilities, contact disclosure and clipboard feedback, motion preferences, illustrated case studies, navigation and the résumé preview.

The build runs TypeScript checking and writes static assets plus gzip and Brotli variants to `dist/`. Run `npm start` for the production server; its default port is 5173 and can be overridden with `PORT`. The server supports asset caching, conditional requests and PDF byte ranges. Static hosts can also serve `dist/` directly.

GitHub Pages uses separate build/upload and deployment jobs in `.github/workflows/deploy.yml`. Deployment waits for a successful build and consumes the explicitly named `github-pages` artifact using the v5 Pages actions.

## Content

Edit content in `src/data/portfolio.ts`. `ProjectPrint` draws all seven illustrated covers; `ProjectVisual` reuses them in case studies. Product screenshots are not rendered. Each case study documents demo, prototype or source limitations.

Replace `public/resume.pdf` to update the résumé. Update the canonical URL and social metadata in `index.html` when changing domains. To refresh the sharing image, open `/src/assets/og-card.svg` through the Vite dev server and export it at 1200 × 630 to `public/og-card.png`. The domain is part of the artwork.

The primary section anchors are `top`, `work`, `about`, `background` and `contact`. The nested `more-work`, `expertise`, `education`, `credentials` and `achievements` anchors remain available.

## Contact

Without `VITE_FORMSPREE_ENDPOINT`, the optional form prepares a draft in the visitor's email app and explains that they must send it there. Configure that build-time environment variable with a Formspree endpoint for direct delivery. Labelled inputs retain content after failed submissions and are disabled while delivery is pending. The direct email link remains available without opening the form.

## Design sources

`src/styles/tokens.css` defines shared tokens. Page styles live in `src/styles/portfolio.css`, motion and landscape styles in `src/styles/landscape.css`, and dialog styles in `src/styles/overlays.css`. The landscape crops and paper texture live in `src/assets/`.

Technology logos are sourced from [Devicon](https://devicon.dev/) and bundled in `src/assets/technology/` with its MIT license. Brand marks belong to their respective owners.
