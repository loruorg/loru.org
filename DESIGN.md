# Design

One flower and one list of names. Before you add something, look for something to remove.

- Data: all numbers, names and texts come from GitHub. Nothing about a project is written by hand.
- Flower: each dot is a commit, at the golden angle from the one before it, like the seeds of a sunflower (`src/flower.ts`). It shows the last 3,000 commits at most.
- Motion (`src/bloom.ts`): new dots leave the middle and the others move outwards. A wave of size runs to the rim. The pointer stirs the dots. When a project is chosen, its dots gather in the middle and the others get small. The visitor can pause it. With reduced motion the flower is still.
- Colour: one blue, lighter at the top, for the flower and the mark only. Text is near black, with one grey. Light theme only.
- Mark: a flower with petals that grow as they go around, in `src/mark.ts`. It does not move. All icons are made from it at build time.
- Type: Onest, with normal letter spacing and no italics.
- Layout: no borders, dividers, cards or tags. A project shows its name. Its text and links open on a click.
- Text: facts only, in few words. Never count the projects, because the set grows. Never say or imply how many people are behind loru.
