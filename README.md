# Skillpath Framer assignment

This folder contains a complete Framer code component for the Skillpath landing page, plus a local Vite preview.

## Run locally

```bash
npm install
npm run dev
```

Vite prints the local URL (normally `http://localhost:5173`). Use `npm run build` for a production build check.

The Vite config includes a no-op development shim for Framer property controls; it does not affect the component when it is pasted into Framer.

The component accepts Framer's sizing style and uses auto height, so it expands to fit its dynamic course grid.

## Use in Framer

1. Create a new Framer project and add a Code Component.
2. Replace its contents with [`src/components/SkillpathLanding.tsx`](src/components/SkillpathLanding.tsx).
3. Drag **SkillpathLanding** onto the canvas and publish.

The component fetches live course and country data from the supplied API using `GET` only. It includes loading skeletons, an error state with retry, an empty state, a country-request fallback (USD), search, price sorting, refundable badges, and a responsive 3/2/1 grid.

## Designer controls

- **Courses title** changes the heading above the dynamic grid.
- **Accent color** changes the main button and visual accent.

## Project structure

```text
skillpath-framer/
├── README.md
├── SUBMISSION_NOTE.md
└── src/
    └── components/
        └── SkillpathLanding.tsx
```

Framer provides React and the `framer` package to code components, so only `src/components/SkillpathLanding.tsx` is needed when using it inside Framer.
