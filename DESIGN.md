---
name: loru
description: Four copies of one L-shaped piece make the logo and the figure of every project. Black, one grey, white.
colors:
  ground: "#ffffff"
  field: "#f3f3f3"
  grey: "#a3a3a3"
  text-2: "#5e5e5e"
  ink: "#111111"
typography:
  display:
    fontFamily: "Golos Text Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.51 of one unit of the L (0.42 below 60rem)"
    fontWeight: 600
    lineHeight: 1.02
  headline:
    fontFamily: "Golos Text Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 1.2rem + 2.2vw, 3rem)"
    fontWeight: 600
    lineHeight: 1.1
  title:
    fontFamily: "Golos Text Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: "Golos Text Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
  code:
    fontFamily: "Geist Mono Variable, ui-monospace, Menlo, Consolas, monospace"
    fontSize: "0.8125rem (0.75rem below 60rem)"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  field: "0.5rem"
spacing:
  gutter: "clamp(1.25rem, 4vw, 3.5rem)"
---

# Design system: loru

## The piece

Three unit squares in an L. Four of them tile a larger L with the same shape. That is the loru mark. The same four pieces, moved and turned, make the figure of each project.

- `src/figures.ts` has the geometry. `src/projects.ts` has the figures. Never draw a piece by hand.
- A figure uses four pieces, in quarter turns, all at one size. Pieces do not overlap.
- One piece is grey. In the mark it is the centre piece, which points the same way as the whole.
- The channel between pieces is 5 units of 100. Marks of 48 px or less use 14 (`PIECE_SMALL`).
- Outer corners have a radius of 10 units of 100, inner corners 4.
- A figure stands for what the project does. It is not the logo of the project.

## Colour

White, black, one grey, and two helpers: `text-2` for secondary text (6.5:1 on white) and `field` for commands. The grey is for pieces only. It is too light for text. The site has a light theme only. The favicon and the GitHub profile images also have a dark version.

## Type

Golos Text for all text, in 400 and 600. Geist Mono for commands only. Letter-spacing is 0. No italics.

## Layout

- First screen: the L is as tall as the window allows. The name sits in its open corner, with the capitals level with the top edge of the L. From 60rem, the list of projects is at the foot, to the right.
- Projects: three columns from 60rem, two from 40rem, one below. Figures stand on a shared ground line. Names, texts, commands and links line up across a row.
- No borders, dividers, cards, tags, icons or section numbers. Space separates things.

## Motion

Only the pieces move. CSS does all of it, except for the loop.

- Load: the pieces of the L close up once, with a small overshoot.
- Loop (`src/loop.ts`, drawn by `src/play.ts`): each piece splits into four, twice, from the open corner outwards. Then the view moves into the grey piece at that corner until it is as large as the L, and it splits into the mark. The first and last frames are the mark. The outline of the L never moves, so the name stays clear. The visitor can pause it. It stops off screen and in a hidden tab. The banner of the GitHub profile has the same loop as an SVG.
- A project in the list (hover or keyboard focus): the L becomes the figure of that project. The title is blended with "difference", so it stays readable over the pieces.
- Scroll: each figure starts as the L and takes its shape while it comes into view. A browser without scroll timelines shows the finished figure.
- A name in the project section (hover or keyboard focus): its figure goes back to the L.
- Reduced motion: no loop, and every figure is still and finished.

## Copy

Few words, each one a fact. A project has a role of a few words, a summary of one or two sentences, the commands from its README, its site, its source and its licence. Leave out facts that go stale, such as versions and star counts. A text about loru never counts or names the projects, because the set grows. Never state or imply how many people are behind loru.
