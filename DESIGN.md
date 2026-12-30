# Design

The river is the design. Everything else is black text on white.

- Data: all numbers, names and texts come from GitHub. Nothing about a project is written by hand.
- Width: the river is as wide as the square root of the commits in that week, so a quiet week stays visible. Inside the river each stream has its exact share. The label under the pointer gives the real numbers.
- Order and colour: the oldest repository is at the top and darkest, the newest at the bottom and lightest. `src/colour.ts` makes the tones for any number of streams. Colour is for streams and the mark only.
- Motion: the middle line of the river moves, the width of a stream never does. The pointer makes ripples. When a project scrolls into view, its stream leaves the river and flows to it. With reduced motion the river is still.
- Mark: a disc that two currents cut into three streams, in `src/mark.ts`. It does not move. All icons are made from it at build time.
- Type: Onest, with normal letter spacing and no italics.
- Layout: no borders, dividers, cards or tags. Light theme only. The GitHub banner also has a dark version.
- Text: facts only, in few words. Never count the projects, because the set grows. Never say or imply how many people are behind loru.
