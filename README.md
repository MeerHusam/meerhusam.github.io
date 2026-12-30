# Meer Husamuddin's portfolio

The Observatory portfolio is built in Next.js and published at https://meerhusam.github.io/.

Use Node.js 22.13 or newer.

- `npm ci` installs the pinned dependencies.
- `npm run dev` runs the development server.
- `npm run build` exports the static site to `out/`.
- `node --experimental-strip-types --test src/lib/*.test.ts` runs the matching and sky tests.

The editable source lives on the `observatory` branch. GitHub Pages publishes the generated files from the root of `main`. Review and test `out/` before copying it into a clean `main` checkout for a release. Include an empty `.nojekyll` file so Pages serves the `_next` directory, then commit and push normally. The 2023 site is preserved in the history of `main`.
