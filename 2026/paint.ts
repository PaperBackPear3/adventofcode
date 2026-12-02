import { inspect, stripVTControlCharacters } from "node:util";
import { createGrid, grid, inBounds } from "./lib.ts";
import type { Point } from "./lib.ts";

const codes = {
  red: "31", orange: "38;5;208", yellow: "33", green: "32",
  blue: "34", violet: "35", cyan: "36", white: "37", gray: "90",
} as const;

export type Color = keyof typeof codes;
export type PaintOptions = { colors?: boolean };
export type RowOptions<T> = PaintOptions & {
  separator?: string;
  format?: (value: T, index: number) => string;
  color?: (value: T, index: number) => Color | undefined;
};
export type GridOptions<T> = PaintOptions & {
  separator?: string;
  format?: (value: T, x: number, y: number) => string;
  color?: (value: T, x: number, y: number) => Color | undefined;
};

function colorsEnabled(options: PaintOptions): boolean {
  return options.colors ?? (process.stdout.isTTY === true && process.env.NO_COLOR === undefined);
}

/** Colour one value; resets afterwards. Example: console.log(paint("found", "green")). */
export function paint(value: unknown, color: Color, options: PaintOptions = {}): string {
  const text = String(value);
  if (!colorsEnabled(options)) return text;
  const start = `\x1b[${codes[color]}m`;
  return start + text.replaceAll("\x1b[0m", `\x1b[0m${start}`) + "\x1b[0m";
}

/** Remove terminal styling for plain output. Example: stripColors(paint("ok", "green")). */
export function stripColors(text: string): string {
  return stripVTControlCharacters(text);
}

/** Format an iterable as one row. Example: paintRow([1, 2, 3], { separator: ", " }). */
export function paintRow<T>(values: Iterable<T>, options: RowOptions<T> = {}): string {
  return Array.from(values, (value, index) => {
    const text = options.format?.(value, index) ?? String(value);
    const color = options.color?.(value, index);
    return color === undefined ? text : paint(text, color, options);
  }).join(options.separator ?? " ");
}

/** Format multiple rows, one per line. Example: paintRows([[1, 2], [3, 4]]). */
export function paintRows<T>(rows: Iterable<Iterable<T>>, options: RowOptions<T> = {}): string {
  return Array.from(rows, row => paintRow(row, options)).join("\n");
}

/** Render grid[y][x] with coordinate-aware formatting/colours. Example: paintGrid(grid("ab\ncd")). */
export function paintGrid<T>(
  rows: readonly (readonly T[])[],
  options: GridOptions<T> = {},
): string {
  return rows.map((row, y) => paintRow(row, {
    colors: options.colors,
    separator: options.separator ?? "",
    format: (value, x) => options.format?.(value, x, y) ?? String(value),
    color: (value, x) => options.color?.(value, x, y),
  })).join("\n");
}

export type MazeOptions = PaintOptions & {
  palette?: Readonly<Record<string, Color>>;
  path?: Iterable<Point>;
};

const mazePalette: Readonly<Record<string, Color>> = {
  "#": "gray", ".": "white", S: "green", E: "red",
  r: "red", o: "orange", y: "yellow", g: "green", b: "blue", v: "violet",
};

/** Colour a text/character maze; path cells become yellow "*". Example: paintMaze("S.#\n..E"). */
export function paintMaze(
  input: string | readonly (readonly string[])[],
  options: MazeOptions = {},
): string {
  const rows = typeof input === "string" ? grid(input) : input;
  const path = new Set<string>();
  for (const [x, y] of options.path ?? []) {
    if (!inBounds(rows, x, y)) throw new RangeError("Path points must be inside the maze");
    path.add(`${x},${y}`);
  }
  const palette = options.palette ?? mazePalette;
  return paintGrid(rows, {
    colors: options.colors,
    format: (cell, x, y) => path.has(`${x},${y}`) ? "*" : cell,
    color: (cell, x, y) => path.has(`${x},${y}`)
      ? "yellow"
      : Object.hasOwn(palette, cell) ? palette[cell] : undefined,
  });
}

export type PointsOptions = PaintOptions & {
  bounds?: readonly [minX: number, minY: number, maxX: number, maxY: number];
  mark?: string;
  empty?: string;
  color?: Color;
};

/** Plot integer [x,y] points, including negative coordinates; bounds are inclusive. Example: paintPoints([[0,0],[2,1]]). */
export function paintPoints(points: Iterable<Point>, options: PointsOptions = {}): string {
  const values = Array.from(points);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x, y] of values) {
    if (!Number.isSafeInteger(x) || !Number.isSafeInteger(y)) {
      throw new RangeError("Points must have safe integer coordinates");
    }
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  if (options.bounds) [minX, minY, maxX, maxY] = options.bounds;
  else if (values.length === 0) return "";
  if (![minX, minY, maxX, maxY].every(Number.isSafeInteger) || minX > maxX || minY > maxY) {
    throw new RangeError("Bounds must be ordered safe integers");
  }
  const cells = createGrid(maxX - minX + 1, maxY - minY + 1, () => false);
  for (const [x, y] of values) {
    if (x < minX || x > maxX || y < minY || y > maxY) {
      throw new RangeError("Points must be inside the requested bounds");
    }
    cells[y - minY][x - minX] = true;
  }
  return paintGrid(cells, {
    colors: options.colors,
    format: occupied => occupied ? (options.mark ?? "#") : (options.empty ?? "."),
    color: occupied => occupied ? (options.color ?? "cyan") : undefined,
  });
}

/** Align a table (or Map entries), supporting ANSI colours and multiline cells; wide glyphs are not measured. Example: paintTable(counts, ["Color", "Count"]). */
export function paintTable(
  rows: Iterable<Iterable<unknown>>,
  headers: readonly string[] = [],
  options: PaintOptions = {},
): string {
  const data = Array.from(rows, row => Array.from(row, cell =>
    (colorsEnabled(options) ? String(cell) : stripColors(String(cell))).split(/\r?\n/),
  ));
  if (headers.length) {
    data.unshift(headers.map(header => paint(header, "cyan", options).split(/\r?\n/)));
  }
  const widths: number[] = [];
  for (const row of data) {
    row.forEach((cell, x) => {
      for (const line of cell) {
        widths[x] = Math.max(widths[x] ?? 0, Array.from(stripColors(line)).length);
      }
    });
  }
  if (widths.length === 0) return "";
  const border = "+" + widths.map(width => "-".repeat(width + 2)).join("+") + "+";
  const output = [border];
  data.forEach((row, index) => {
    const height = row.reduce((max, cell) => Math.max(max, cell.length), 1);
    for (let y = 0; y < height; y++) {
      output.push("|" + widths.map((width, x) => {
        const text = row[x]?.[y] ?? "";
        return ` ${text}${" ".repeat(width - Array.from(stripColors(text)).length)} `;
      }).join("|") + "|");
    }
    if (headers.length && index === 0) output.push(border);
  });
  if (!(headers.length && data.length === 1)) output.push(border);
  return output.join("\n");
}

/** Inspect arbitrary input, Maps, Sets or circular objects. Example: paintInput({ counts, visited }). */
export function paintInput(
  value: unknown,
  options: PaintOptions & { depth?: number } = {},
): string {
  return inspect(value, { colors: colorsEnabled(options), depth: options.depth ?? 4, compact: false });
}
