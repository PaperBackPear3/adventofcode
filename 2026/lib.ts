import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Read the puzzle input. The file name comes from the first CLI argument
 * (default "input.txt") and is resolved against the day's folder, so
 * `node day1/main.ts sample.txt` works from any working directory.
 */
export function readInput(dir: string, fallback = "input.txt"): string {
  const file = process.argv[2] ?? fallback;
  return readFileSync(resolve(dir, file), "utf8").trimEnd();
}

/** Split into rows (LF or CRLF), keeping empty rows. Example: lines("a\nb") -> ["a", "b"]. */
export const lines = (text: string): string[] => text.split(/\r?\n/);
/** Extract all signed integers. Example: ints("x=-12, y=3") -> [-12, 3]. */
export const ints = (text: string): number[] => (text.match(/-?\d+/g) ?? []).map(Number);
/** Split into Unicode characters. Example: chars("roy") -> ["r", "o", "y"]. */
export const chars = (text: string): string[] => Array.from(text);
/** Split on any whitespace. Example: words(" a\tb c ") -> ["a", "b", "c"]. */
export const words = (text: string): string[] => text.match(/\S+/g) ?? [];

/** Split into sections separated by blank lines. Example: blocks("a\nb\n\nc") -> ["a\nb", "c"]. */
export function blocks(text: string): string[] {
  const normalized = text.replace(/\r\n/g, "\n").replace(/^\n+|\n+$/g, "");
  return normalized === "" ? [] : normalized.split(/\n[ \t]*\n(?:[ \t]*\n)*/);
}

/** Integers per row. Example: intRows("1 -2\n3,4") -> [[1, -2], [3, 4]]. */
export function intRows(text: string): number[][] {
  return text === "" ? [] : lines(text.replace(/(?:\r?\n)+$/g, "")).map(ints);
}

/** Count occurrences in one pass. Example: frequencies("roygr").get("r") -> 2. */
export function frequencies<T>(values: Iterable<T>): Map<T, number> {
  const counts = new Map<T, number>();
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}

/** Group values by a computed key. Example: groupBy([1, 2, 3], n => n % 2).get(1) -> [1, 3]. */
export function groupBy<T, K>(values: Iterable<T>, keyOf: (value: T) => K): Map<K, T[]> {
  const groups = new Map<K, T[]>();
  for (const value of values) {
    const key = keyOf(value);
    const group = groups.get(key);
    if (group) {
      group.push(value);
    } else {
      groups.set(key, [value]);
    }
  }
  return groups;
}

/** Map each value to every index where it appears, e.g. positions("roygbv").get("g") -> [3]. */
export function positions<T>(values: Iterable<T>): Map<T, number[]> {
  const result = new Map<T, number[]>();
  let index = 0;
  for (const value of values) {
    const list = result.get(value);
    if (list) list.push(index);
    else result.set(value, [index]);
    index++;
  }
  return result;
}

/** Wrap-around access for repeating patterns: cyclic("roygbv", 7) === "o", cyclic(xs, -1) is the last. */
export function cyclic<T>(values: ArrayLike<T>, index: number): T {
  if (values.length === 0) throw new RangeError("Cannot index an empty sequence");
  return values[((index % values.length) + values.length) % values.length];
}

/** A grid coordinate as [x, y]. Example: const start: Point = [0, 0]. */
export type Point = readonly [x: number, y: number];

/** Manhattan distance between two [x, y] points. Example: manhattanDistance([1, 2], [4, 6]) -> 7. */
export function manhattanDistance(a: Point, b: Point): number {
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
}

/** Greatest common divisor of safe integers; the result is non-negative. Example: gcd(54, 24) -> 6. */
export function gcd(a: number, b: number): number {
  if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b)) {
    throw new RangeError("GCD inputs must be safe integers");
  }
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

/** Least common multiple of safe integers; lcm() is 1 and any zero input gives 0. */
export function lcm(...values: number[]): number {
  let result = 1;
  for (const value of values) {
    if (!Number.isSafeInteger(value)) {
      throw new RangeError("LCM inputs must be safe integers");
    }
    if (result === 0 || value === 0) {
      result = 0;
      continue;
    }
    result = Math.abs((result / gcd(result, value)) * value);
    if (!Number.isSafeInteger(result)) {
      throw new RangeError("LCM result exceeds the safe integer range");
    }
  }
  return result;
}

/** Merge overlapping or adjacent inclusive integer ranges without mutating input. */
export function mergeRanges(
  ranges: Iterable<readonly [start: number, end: number]>,
): [start: number, end: number][] {
  const sorted = Array.from(ranges, ([start, end]): [number, number] => {
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end) {
      throw new RangeError("Ranges must have ordered safe integer bounds");
    }
    return [start, end];
  }).sort(([aStart, aEnd], [bStart, bEnd]) => aStart - bStart || aEnd - bEnd);

  const merged: [number, number][] = [];
  for (const [start, end] of sorted) {
    const previous = merged.at(-1);
    if (previous && start <= previous[1] + 1) previous[1] = Math.max(previous[1], end);
    else merged.push([start, end]);
  }
  return merged;
}

/** Map each grid value to its [x, y] coordinates in row-major order. Example: positionsInGrid(grid("#.\n.#")).get("#") -> [[0, 0], [1, 1]]. */
export function positionsInGrid<T>(map: readonly (readonly T[])[]): Map<T, Point[]> {
  const result = new Map<T, Point[]>();
  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map[y].length; x++) {
      const value = map[y][x];
      const list = result.get(value);
      if (list) list.push([x, y]);
      else result.set(value, [[x, y]]);
    }
  }
  return result;
}

/** Group [x, y] points by row y, preserving input order. Example: groupByRow([[1, 2], [3, 2]]).get(2) -> [[1, 2], [3, 2]]. */
export function groupByRow(points: Iterable<Point>): Map<number, Point[]> {
  return groupBy(points, ([, y]) => y);
}

/** Group [x, y] points by column x, preserving input order. Example: groupByCol([[1, 2], [1, 3]]).get(1) -> [[1, 2], [1, 3]]. */
export function groupByCol(points: Iterable<Point>): Map<number, Point[]> {
  return groupBy(points, ([x]) => x);
}

/** Parse a rectangular character grid indexed as grid[y][x]. Example: grid("ab\ncd")[1][0] -> "c". */
export function grid(text: string): string[][];
/** Parse a grid and convert each cell with (char, x, y). Example: grid("12\n34", Number) -> [[1, 2], [3, 4]]. */
export function grid<T>(text: string, parse: (char: string, x: number, y: number) => T): T[][];
export function grid(
  text: string,
  parse: (char: string, x: number, y: number) => unknown = char => char,
): unknown[][] {
  const input = text.replace(/(?:\r?\n)+$/g, "");
  if (input === "") return [];
  const rows = lines(input).map(chars);
  const width = rows[0].length;
  if (rows.some(row => row.length !== width)) {
    throw new Error("Grid rows must have the same width");
  }
  return rows.map((row, y) => row.map((char, x) => parse(char, x, y)));
}

/** Create a width x height grid (grid[y][x]); each cell comes from the factory. Example: createGrid(3, 2, () => ".") */
export function createGrid<T>(
  width: number,
  height: number,
  makeCell: (x: number, y: number) => T,
): T[][] {
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 0 || height < 0) {
    throw new RangeError("Grid dimensions must be non-negative safe integers");
  }
  return Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => makeCell(x, y)),
  );
}

/** Check whether integer x, y is inside the grid. Example: inBounds(grid("ab"), 1, 0) -> true. */
export function inBounds<T>(map: readonly (readonly T[])[], x: number, y: number): boolean {
  return Number.isInteger(x) && Number.isInteger(y)
    && y >= 0 && y < map.length && x >= 0 && x < map[y].length;
}

const cardinalDirections: readonly Point[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const diagonalDirections: readonly Point[] = [[1, -1], [1, 1], [-1, 1], [-1, -1]];

/** In-bounds neighbors: up, right, down, left (+ NE, SE, SW, NW with diagonals). Example: neighbors(map, 0, 0) -> [[1, 0], [0, 1]]. */
export function neighbors<T>(
  map: readonly (readonly T[])[],
  x: number,
  y: number,
  diagonals = false,
): Point[] {
  if (!inBounds(map, x, y)) {
    throw new RangeError("Neighbor origin must be inside the grid");
  }
  const result: Point[] = [];
  const directions = diagonals
    ? [...cardinalDirections, ...diagonalDirections]
    : cardinalDirections;
  for (const [dx, dy] of directions) {
    const nx = x + dx;
    const ny = y + dy;
    if (inBounds(map, nx, ny)) result.push([nx, ny]);
  }
  return result;
}

/** All [x, y] cells equal to a value or matching a predicate. Example: findInGrid(grid("S.\n.S"), "S") -> [[0, 0], [1, 1]]. */
export function findInGrid<T>(
  map: readonly (readonly T[])[],
  match: T | ((cell: T, x: number, y: number) => boolean),
): Point[] {
  const test = typeof match === "function"
    ? match as (cell: T, x: number, y: number) => boolean
    : (cell: T) => cell === match;
  const result: Point[] = [];
  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map[y].length; x++) {
      if (test(map[y][x], x, y)) result.push([x, y]);
    }
  }
  return result;
}
