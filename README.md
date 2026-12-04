Every year i challenge myself in the [AOC](https://adventofcode.com/2024/about) with different lenguages i want to get better or learn.

played with:

- GO
- Python
- TypeScript (2026)

## TypeScript input and map helpers (2026)

Import helpers from `2026/lib.ts`. `readInput(import.meta.dirname)` reads the
CLI-selected file (default `input.txt`) and removes trailing whitespace.

- `lines(text)`: LF/CRLF rows, preserving empty rows.
- `ints(text)`: signed integers extracted from text.
- `chars(text)` / `words(text)`: Unicode characters / whitespace-separated tokens.
- `blocks(text)`: sections separated by blank lines, with CRLF normalized.
- `intRows(text)`: integers per row, ignoring trailing line breaks.
- `frequencies(iterable)`: occurrence counts in a `Map`, in one pass.
- `groupBy(iterable, keyOf)`: group values by a computed key, in one pass.
- `positions(iterable)`: `Map` from each value to all indices where it occurs.
- `positionsInGrid(grid)`: `Map` from each cell value to its `[x, y]`
  coordinates, in row-major order.
- `groupByRow(points)` / `groupByCol(points)`: group `[x, y]` points into a
  `Map` keyed by row `y` / column `x`, preserving input order and duplicates.
  Only rows/columns containing supplied points appear.
- `manhattanDistance(a, b)`: Manhattan distance between two `[x, y]` points.
- `gcd(a, b)` / `lcm(...values)`: integer GCD and LCM helpers; LCM validates
  safe integer results.
- `mergeRanges(ranges)`: sort and merge overlapping or adjacent inclusive
  integer ranges without mutating the input.
- `cyclic(sequence, index)`: wrap-around access for repeating patterns
  (negative indices count from the end).
- `grid(text, parse?)`: rectangular character grid, optionally converting cells
  with `(char, x, y) => value`. Preserves spaces, ignores trailing line breaks,
  and rejects uneven row widths. Empty input produces `[]`.
- `createGrid(width, height, (x, y) => value)`: create independent cells.
- `inBounds(grid, x, y)` / `neighbors(grid, x, y, diagonals = false)`:
  bounds checks and valid adjacent `[x, y]` coordinates. Neighbors are ordered
  up, right, down, left, then diagonals NE, SE, SW, NW when enabled.
  An out-of-bounds origin throws.
- `findInGrid(grid, valueOrPredicate)`: all `[x, y]` cells matching a value or
  `(cell, x, y) => boolean`.

Grids are indexed as `grid[y][x]`. Maps support `.get(key)`, `.set(key, value)`,
`.has(key)`, and iteration; missing keys return `undefined`.

```ts
import {
  readInput, chars, frequencies, grid, neighbors, findInGrid, groupByRow, groupByCol,
} from "../lib.ts";

const input = readInput(import.meta.dirname);
const colors = chars(input); // One-line input, such as "roygbvroygbv"
const counts = frequencies(colors);
const redCount = counts.get("r") ?? 0;
const positions = grid("roy\ngbv");
for (const [x, y] of neighbors(positions, 0, 0)) {
  console.log(positions[y][x]);
}

const trees = findInGrid(grid("#.#\n..#"), "#");
console.log(groupByRow(trees).get(0)); // [[0, 0], [2, 0]]
console.log(groupByCol(trees).get(2)); // [[2, 0], [2, 1]]
```

From `2026/`, run `npm run check` for type checking and
`node --test lib.test.ts` for helper tests (Node 24+).

## Terminal painting helpers (2026)

Import from `2026/paint.ts`. Each function has a short inline usage example.
All renderers return strings; use `console.log(...)` to print them.
Colours are enabled on an interactive stdout unless `NO_COLOR` is set.
Pass `{ colors: true }` to force ANSI colours or `{ colors: false }` for plain text.

- `paint(value, color, options?)` / `stripColors(text)`: style or remove styling.
- `paintRow(values, options?)` / `paintRows(rows, options?)`: format iterable rows
  with optional separators, cell formatting and colours.
- `paintGrid(grid, options?)`: render cells with `(value, x, y)` callbacks.
- `paintMaze(textOrGrid, options?)`: colour walls, start/end and `roygbv` letters;
  optionally supply a palette or a path of `[x, y]` points, shown as yellow `*`.
- `paintPoints(points, options?)`: plot integer coordinates with automatic bounds
  (including negative coordinates), or inclusive `[minX, minY, maxX, maxY]`
  bounds. Out-of-bounds points throw; marks and empty cells are customizable.
- `paintTable(rows, headers?, options?)`: bordered tables, including Map entries,
  uneven rows and multiline cells. ANSI styling does not affect alignment;
  wide Unicode glyphs and tabs are not measured as terminal display widths.
- `paintInput(value, options?)`: inspect arbitrary values, Maps, Sets and circular
  objects; optional `depth` defaults to 4.

```ts
import { frequencies, readInput } from "../lib.ts";
import { paintMaze, paintPoints, paintTable } from "../paint.ts";

console.log(paintMaze(readInput(import.meta.dirname)));
console.log(paintTable(frequencies("roygbvroygbv"), ["Colour", "Count"]));
console.log(paintPoints([[0, 0], [2, 1], [1, 2]]));
```

Run `node --test lib.test.ts paint.test.ts` for both helper suites.
