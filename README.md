# Artem Ripa: portfolio

Personal portfolio site with WebGL scenes and scroll-driven animation.

**Live:** [artem-ripa.github.io/portfolio](https://artem-ripa.github.io/portfolio/)

## Stack

- Vite, React, TypeScript
- Three.js with React Three Fiber
- GSAP ScrollTrigger and Lenis
- Plain CSS with design tokens (`src/styles/tokens.css`)

## Run locally

```bash
npm install
npm run dev
```

The site opens at <http://localhost:5199>. Use `npm run build` for a production build.

## Performance and accessibility

- WebGL scenes load lazily and are turned off on mobile and with `prefers-reduced-motion`
- Three.js geometry is disposed on unmount
- Semantic HTML and visible focus states

All site copy lives in `src/data/content.ts`. Pushes to `main` deploy to GitHub Pages.

## Author

Artem Ripa, [github.com/artem-ripa](https://github.com/artem-ripa)
