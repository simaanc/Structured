# Structured

Generative math patterns with Lindenmayer systems.

Structured is an interactive generative art tool. It grows geometric patterns from randomly generated, parametric L-System rules and draws them to a canvas. Sliders and color pickers control the growth, the branching, the shapes and the color drift, and the canvas redraws as you change them. Every pattern can be saved as a short seed code and rebuilt exactly from it later, or exported as an SVG.

**[Try it live →](https://christophersimaan.com/projects/structured/live)** · [Project page](https://christophersimaan.com/projects/structured)

![A pattern generated with Structured](https://cdn.sanity.io/images/23v7skb2/production/26e1dd6bec0c8a9b2bd09c88c1e13a03dc2c2367-940x940.jpg)

## Features

- **L-System simulation** with both simple and parametric rule generation. Rules for each run are produced by a seeded random generator, so a run can be repeated exactly.
- **Six primitives**: lines, squares, circles, triangles, hexagons and cubes, each shape (other than lines) drawn filled or outlined.
- **Appearance controls**: fill and stroke opacity, stroke thickness, color drift, and a base color picked in HSV.
- **Seed codes** that pack every parameter plus the random seed into one string. Copy one to share a design; paste one to load it.
- **SVG export** of the current pattern through [canvas2svg](https://github.com/gliffy/canvas2svg).
- **Remembers your settings** between visits in a browser cookie.

## Controls

| Group      | Settings                                                                      |
| ---------- | ----------------------------------------------------------------------------- |
| System     | Iterations, max primitives, initial branches, turn angle, position scatter    |
| Size       | Base segment length, width/height ratios, min and max random size factor      |
| Appearance | Color drift, fill opacity, stroke opacity, stroke thickness, base color (HSV) |
| Shapes     | Which primitives to draw, and whether each is filled                          |

Press **Enter** (or **Generate New**) to grow a new pattern with fresh random rules. **Reset to Defaults** restores the starting settings and clears the saved cookie.

## How it works

1. **Axiom.** The system starts from an axiom made of _n_ initial branches (`[X]++` repeated).
2. **Rules.** Production rules for the variables `W`, `X`, `Y` and `Z` are generated from the seeded random function, using the turtle symbols `F` (draw forward), `+` / `-` (turn), and `[` / `]` (push / pop state).
3. **Growth.** The rules are applied once per iteration. The string grows exponentially, so iterations are capped at 10 and drawing stops at the max primitives limit.
4. **Drawing.** A turtle walks the final string over a `CanvasRenderingContext2D`, drawing the enabled primitives at each step, with randomized size factors, position scatter and color drift between steps.
5. **Seeds.** A seed code is the Base64 encoding of the JSON parameter set plus the random seed string. Seed codes are untrusted input when pasted: they are validated, and every number is clamped to its slider range before use.

## Tech stack

- [Next.js 15](https://nextjs.org) (App Router) with React 19 and TypeScript
- Tailwind CSS 4
- Canvas 2D rendering, SVG export via canvas2svg
- [seedrandom](https://github.com/davidbau/seedrandom) for reproducible randomness
- [react-colorful](https://github.com/omgovich/react-colorful) for the color picker

## Getting started

Requires Node.js 20 or later.

```bash
npm ci
npm run dev
```

The app is served under a base path, so open **http://localhost:3000/projects/structured/live/** (not the bare root).

### Scripts

| Command             | What it does                        |
| ------------------- | ----------------------------------- |
| `npm run dev`       | Start the dev server with Turbopack |
| `npm run build`     | Production build                    |
| `npm start`         | Serve the production build          |
| `npm run lint`      | Lint the whole project with ESLint  |
| `npm run typecheck` | Type-check with `tsc --noEmit`      |
| `npm run pretty`    | Format the project with Prettier    |

A Husky pre-commit hook runs ESLint and Prettier on staged files through lint-staged.

## Project structure

```
app/                  Next.js entry: layout, page state, seed loading, cookie persistence
components/
  Controls.tsx        Sidebar: sliders, color picker, shape toggles, seed and export buttons
  StructuredCanvas.tsx  Canvas that runs and draws the L-System
systems/
  LSystem.ts          L-System engine: rule generation, growth, turtle drawing
  RandomString.ts     Seeded random rule-string generator
utils/
  seedSystem.ts       Encode and decode seed codes
  paramValidation.ts  Parameter ranges, validation and clamping for untrusted input
  cookieStorage.ts    Save and restore settings in a cookie
types/                Shared types and the canvas2svg type declarations
```

## Deployment

`next.config.ts` sets `basePath` and `assetPrefix` to `/projects/structured/live`, which matches where the app is hosted. Change both if you deploy it elsewhere.
