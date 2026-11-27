---
name: loru
description: Open storage for the Library of Open Reusable Utilities. One specimen of square cells shows each project at work.
colors:
  mark: "#e23a1e"
  ground: "#e4e5e1"
  paper: "#f5f5f2"
  ink: "#131413"
  ink-2: "#565955"
  mute: "#a8aba6"
typography:
  display:
    fontFamily: "Schibsted Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.125rem, 1.1rem + 3.6vw, 4.25rem)"
    fontWeight: 640
    lineHeight: 1
    letterSpacing: "0em"
  headline:
    fontFamily: "Schibsted Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 1.3rem + 2.2vw, 3.25rem)"
    fontWeight: 640
    lineHeight: 1
    letterSpacing: "0em"
  title:
    fontFamily: "Schibsted Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 560
    lineHeight: 1.15
    letterSpacing: "0em"
  wordmark:
    fontFamily: "Schibsted Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.3rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0em"
  body-large:
    fontFamily: "Schibsted Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0em"
  body:
    fontFamily: "Schibsted Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  name-small:
    fontFamily: "Schibsted Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 560
    lineHeight: 1.4
    letterSpacing: "0em"
  body-small:
    fontFamily: "Schibsted Grotesk Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0em"
  label:
    fontFamily: "Martian Mono Variable, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
  label-link:
    fontFamily: "Martian Mono Variable, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0em"
rounded:
  none: "0px"
spacing:
  gutter: "clamp(1.25rem, 4vw, 3.5rem)"
  stack: "1.5rem"
  plate: "3.5rem"
  register: "4.5rem"
components:
  wordmark:
    textColor: "{colors.ink}"
    typography: "{typography.wordmark}"
  wordmark-register:
    textColor: "{colors.paper}"
    typography: "{typography.wordmark}"
  index-entry:
    textColor: "{colors.ink-2}"
    typography: "{typography.title}"
    padding: "0.4rem 0"
  index-entry-active:
    textColor: "{colors.ink}"
    typography: "{typography.title}"
  index-role:
    textColor: "{colors.ink-2}"
    typography: "{typography.body-small}"
  tick:
    backgroundColor: "{colors.mark}"
    rounded: "{rounded.none}"
    size: "0.55rem"
  tick-plate:
    backgroundColor: "{colors.mark}"
    rounded: "{rounded.none}"
    size: "0.6rem"
  specimen-case:
    backgroundColor: "{colors.paper}"
    height: "40svh"
  specimen-case-wide:
    backgroundColor: "{colors.paper}"
    height: "100svh"
  plate-summary:
    textColor: "{colors.ink}"
    typography: "{typography.body-large}"
  fact-label:
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
  fact-value:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
  site-link:
    textColor: "{colors.ink}"
    typography: "{typography.label-link}"
  source-link:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
  register:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    padding: "4.5rem clamp(1.25rem, 4vw, 3.5rem) 2.5rem"
  register-head:
    textColor: "{colors.mute}"
    typography: "{typography.label}"
  register-name:
    textColor: "{colors.paper}"
    typography: "{typography.name-small}"
---

# Design System: loru

## Overview

**Creative North Star: "The Specimen Drawer"**

loru.org is open storage for the Library of Open Reusable Utilities. One specimen of square cells changes into the working mechanism of each project: a molecule search, an agent trace, page traffic and a turmite walk. The page around it is quiet. It has a gallery-grey ground, a white case for the specimen, near-black text and one red mark.

Density is low on the text side and high in the specimen and in the register at the foot. Copy is minimal. Each line states a fact. Proof comes from the specimen and from the numbers of each project.

The page has no cards, tags, pills, borders, dividers, shadows, gradients, glass, italics or section numbers. Position, weight and the specimen give the structure.

**Key Characteristics:**
- Six colours. One of them is red.
- Two variable faces at zero tracking: a grotesk for words, a mono for data.
- Square cells are the only particle and the only shape.
- The specimen stays in view for the full page.
- One project is active at a time. A red square marks it.
- A dense ink register closes the page.

## Colors

A cool grey and white ground with near-black ink and one specimen red. All six colours are used at full strength.

### Primary
- **Specimen Red** (mark, #e23a1e): The active mark. It shows the active project's tick, the live part of each specimen (matched atoms, the open span, AI agents, the ant), the focus ring, the text selection and the last cell of the logo.

### Neutral
- **Gallery Grey** (ground, #e4e5e1): The page background and the browser theme colour.
- **Label Paper** (paper, #f5f5f2): The specimen case. Also the text colour on the ink register and the selected-text colour.
- **Drawer Ink** (ink, #131413): Headlines, active names, body text and the register band. The main tone of specimen cells.
- **Graphite** (ink-2, #565955): Secondary text: the hero line, resting index names, roles and fact labels. Link underlines on the register. The scrollbar thumb.
- **Pewter** (mute, #a8aba6): Link underlines on light grounds, the register's column heads, and resting or secondary specimen cells.

### Named Rules
**The One Red Rule.** Red has one meaning: what is active or live now. It never colours text and never fills a page surface.

**The Six Inks Rule.** The six tokens are the full palette. Do not add tints, shades, gradients or partial opacity.

**The Mute Is Not Text Rule.** Pewter has 1.84:1 contrast on ground, so it never sets text on ground or paper. Graphite (5.61:1 on ground) is the lightest text tone there. Pewter is text only on the ink register (7.95:1).

## Typography

**Display Font:** Schibsted Grotesk Variable (with ui-sans-serif, system-ui, sans-serif)
**Body Font:** Schibsted Grotesk Variable
**Label/Mono Font:** Martian Mono Variable (with ui-monospace, SF Mono, Menlo, monospace)

**Character:** A firm grotesk with heavy, upright headlines, and a wide mono for measured data. Both faces load as variable fonts on the weight axis, so the system uses in-between weights (560, 640).

### Hierarchy
- **Display** (640, clamp(2.125rem, 1.1rem + 3.6vw, 4.25rem), 1): The hero headline only. Balanced wrap.
- **Headline** (640, clamp(2rem, 1.3rem + 2.2vw, 3.25rem), 1): Project names on plates and the not-found headline.
- **Title** (560, 1.5rem, 1.15): Project names in the index.
- **Wordmark** (700, 1.3rem, 1): "loru" beside the mark.
- **Body Large** (400, 1.1875rem, 1.45): The one-sentence plate summary. Maximum 34ch.
- **Body** (400, 1.0625rem, 1.55): Default text and the hero line (maximum 34ch).
- **Name Small** (560, 1.0625rem, 1.4): Project names in the register.
- **Body Small** (400, 0.875rem, 1.4): The one-fact role under each index name.
- **Label** (Martian Mono 400, 0.75rem, 1.5): Plate facts, the GitHub handle and the register. Register rows use line-height 1.4.
- **Label Link** (Martian Mono 400, 0.8125rem, 1.4): The site link on each plate.

### Named Rules
**The Zero Tracking Rule.** Letter-spacing is 0 at every size. No negative tracking and no tracked capitals.

**The Data In Mono Rule.** Facts, licences, repository paths, host names and the GitHub handle use Martian Mono. Names, headlines and sentences use Schibsted Grotesk.

**The Upright Rule.** No italics. Emphasis comes from weight (640 for headlines, 560 for names) or from ink against graphite.

## Layout

The page has one gutter: clamp(1.25rem, 4vw, 3.5rem). The hero line and the plate summary stop at 34ch.

Below 60rem, the page is one column: the bar, the specimen band, the hero, four plates and the register. The specimen band is sticky at the top and 40svh high. Plates have a 40svh scroll margin, so a linked plate does not go under the band. The plate that crosses 72% of the viewport height is active.

At 60rem and up, the stage is two columns at 5fr and 7fr. Text is on the left. The specimen case is on the right, sticky and 100svh high, for the full length of the plates. The bar sits over both columns: the wordmark over the text, the GitHub link over the case. The bar lets the pointer through to the canvas, except on its two links. The hero is at least 100svh high with 9rem above the headline. Plates are at least 76svh high. The plate that crosses 50% of the viewport height is active.

Below 40rem, the register hides its Site column.

Vertical rhythm: 1.5rem between items in a plate (stack), 3.5rem above and below a plate (plate), 4.5rem above the register table and above the colophon (register). The not-found page centres the wordmark, a headline and one link in one 100svh column.

### Named Rules
**The Held Specimen Rule.** The specimen never scrolls away. It is a sticky case on wide screens and a sticky band on phones. Only the register moves over it.

## Elevation & Depth

The page is flat. Depth comes from tone: the paper case on the grey ground, and the ink register at the foot. The register is above the sticky case in the stack, so it covers the case at the end of the page. Real depth exists only inside the specimen: a perspective camera at 3 world units, far ink cells (z below -0.42) drawn in pewter, and a fixed draw order of pewter, then ink, then red, so red is always on top.

### Named Rules
**The Flat Page Rule.** No shadows, blurs or glass on the page. Depth is the specimen's job.

## Shapes

Every shape is a square or is made of squares: specimen cells, the tick, the four cells of the logo. Corner radius is 0. Round forms, such as atoms and the head of the Turmite T, are made of square cells. The only lines are link underlines (1px, 0.24em offset), the 1.5px stroke of the arrow (square caps) and the focus ring.

### Named Rules
**The Square Rule.** Radius is 0. A new form uses square cells, never circles or strokes.

**The No-Line Rule.** No borders, dividers or rules. Use space, tone and weight to separate things.

## Components

### Wordmark and Mark
- **Mark:** Four squares on a 16-unit grid: 7-unit cells with a 2-unit gap. Three cells use the current text colour. The bottom-right cell is mark red. It shows at 1.05rem, 0.55rem before the word.
- **Wordmark:** "loru" in the wordmark style, no underline. Ink on the page, paper on the register.
- **Favicon:** The same mark. In a dark browser, the three ink cells change to paper.

### Bar
- **Style:** The wordmark on the left. On the right, the GitHub mark (1rem) and "loruorg" in label mono, no underline.
- **Spacing:** 1.25rem block padding on phones, 2rem on wide screens.

### Index Entry
The project list in the hero. Resting names are dim. The active name lights.
- **Rest:** Name in graphite (title style), role below in graphite (body small). No underline. The arrow is hidden, 0.4rem down and left.
- **Active:** Name in ink. The arrow comes in and settles. A red tick (0.55rem square) scales up from 0 in the gutter to the left of the name. The tick hangs outside the text column, so names keep one left edge with the headline.
- **Trigger:** Hover, keyboard focus, the plate at the reading line, or the idle cycle of the specimen. One entry is active at a time.

### Plate
One section for each project.
- **Headline:** The project name. When the plate is active, a 0.6rem red tick hangs in the gutter at its middle.
- **Summary:** One sentence, body large, maximum 34ch.
- **Facts:** A two-column list in label mono. Labels in graphite, values in ink. Gaps 0.6rem down and 1.5rem across.
- **Link:** The host name in label-link mono with a 0.7rem arrow, underlined in pewter.

### Links
- **Style:** Text colour, 1px underline in pewter (graphite on the register), 0.24em offset.
- **Hover:** The underline changes to the text colour.

### Register
The dense closing record.
- **Band:** Full width, ink with paper text. Padding 4.5rem above and 2.5rem below.
- **Table:** Project, Licence, Source and Site. Label mono. Column heads in pewter at weight 400. Project names in name-small grotesk. No lines between rows. A licence id never breaks across lines. The table scrolls sideways if it is too wide.
- **Colophon:** The wordmark in paper, 4.5rem below the table.

### States
- **Active:** One project at a time, shown by the tick, the ink name, the arrow and the specimen.
- **Hover:** Links change their underline to the text colour. Index entries become active.
- **Focus:** A 2px mark-red outline, 4px offset, 1px corner, on every focusable element.
- **Selection:** Mark-red background with paper text.
- **Timing:** All state changes use one ease-out curve, cubic-bezier(0.16, 1, 0.3, 1). Underline 0.3s, arrow fade 0.35s, name colour 0.45s, tick and arrow movement 0.5s.

### Specimen
The signature component. One canvas in the paper case shows one form at a time.
- **Cells:** One shared pool of 900 to 1800 square cells (canvas area divided by 420). The cell edge is 2.2px to 5px, snapped to device pixels. Size 0 hides a cell.
- **Tones:** Ink is the subject: carbon atoms and bonds, model calls, the page, people, the turmite's black cells, the T. Pewter is secondary or at rest: other atoms, tool and retrieval spans, the earlier run, the empty lattice, the opening field, far cells. Red is the live part: the matched atoms, the open span, the AI agents, the ant.
- **Forms:** The opening field (a square grid of pewter cells at 0.55 size). mossflux: a tryptophan molecule turns while a substructure search matches its indole ring atom by atom. mcpd: an agent run grows as a trace waterfall, with the open span in red. Micaforge: red AI agents run to a page and leave, while a few people arrive and stay. Turmite: Langton's ant walks a grid, then all cells fly into the Turmite T, in ink only.
- **Opening:** The page opens on the field. After 900ms the first form assembles.
- **Flight:** On a change of form, cells leave in a left-to-right sweep over 0.6s (75% by position, 25% fixed jitter). Each cell springs to its new place (stiffness 70 to 122, damping ratio 0.74). A swirl bends each path while the cell is far from its target, so cells arc and do not slide.
- **Idle cycle:** While the hero is in view and no entry or plate is active, the forms change in index order. Each form stays for its own story: mossflux 8s, mcpd 7s, Micaforge 9s, Turmite 9.6s, never less than 4s. The cycle stops when the hero is out of view or the tab is hidden. The animation stops when the canvas is off screen.
- **Priority:** A hovered or focused entry, then the plate at the reading line, then the idle cycle.
- **Pointer:** Only a mouse, and only over the canvas. It tilts the view (up to 0.32 rad yaw, 0.2 rad pitch) and pushes cells within 84px aside by up to 26px. Both ease back when the pointer leaves. Touch does not tilt, and vertical scroll stays free.
- **Reduced motion:** No loop, no opening and no cycle. Each form shows one still frame that tells its story (the full match, the trace at 71%, the traffic at 9s, the T). A change of form snaps with no flight. CSS transitions take 0.01ms.
- **Repeat:** All forms use a seeded random source, so each visit draws the same specimen.
- **Access:** The canvas is an image with a label that describes the active form.

### Named Rules
**The Shared Cells Rule.** Every form uses the same pool of cells and the same three tones. A new form gives the cells new targets. It never adds a new particle, colour or line.

**The Still Frame Rule.** Every form has a still moment that tells its full story without motion, and a dwell time for the idle cycle.

## Do's and Don'ts

### Do:
- **Do** use only the six colour tokens, at full strength.
- **Do** set all text at letter-spacing 0.
- **Do** mark the one active project with a square red tick that hangs in the gutter (0.55rem in the index, 0.6rem on a plate).
- **Do** set data (facts, licences, repository paths, host names) in Martian Mono.
- **Do** build each new specimen form from the shared square cells and the three tones, with a still frame and a dwell time.
- **Do** keep the specimen in view: a sticky case at 60rem and up, a sticky 40svh band below.
- **Do** write minimal copy. Use few words. Each one states a fact.
- **Do** show the focus ring in mark red (2px, 4px offset) on every focusable element.

### Don't:
- **Don't** use tags, pills, chips or badges.
- **Don't** use italics.
- **Don't** use negative letter-spacing.
- **Don't** draw dividers, rules or lines between items. Link underlines, the arrow and the focus ring are the only lines.
- **Don't** put content in bordered or shadowed boxes or cards.
- **Don't** number sections.
- **Don't** add colours, tints, shades or opacity variants. Change opacity only to show or hide a full element, as the index arrow does.
- **Don't** use mark red for text or for a large fill.
- **Don't** round corners.
- **Don't** let the pointer tilt the specimen outside the canvas, or on touch.
- **Don't** state or imply how many people are behind loru. No "solo", no team size.
