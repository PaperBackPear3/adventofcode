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

export const lines = (text: string): string[] => text.split(/\r?\n/);
export const ints = (text: string): number[] => (text.match(/-?\d+/g) ?? []).map(Number);
export const chars = (text: string): string[] => Array.from(text);
export const words = (text: string): string[] => text.match(/\S+/g) ?? [];

export function blocks(text: string): string[] {
  const normalized = text.replace(/\r\n/g, "\n").replace(/^\n+|\n+$/g, "");
  return normalized === "" ? [] : normalized.split(/\n[ \t]*\n(?:[ \t]*\n)*/);
}

export function intRows(text: string): number[][] {
  return text === "" ? [] : lines(text.replace(/(?:\r?\n)+$/g, "")).map(ints);
}

export function frequencies<T>(values: Iterable<T>): Map<T, number> {
  const counts = new Map<T, number>();
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}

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

export type Point = readonly [x: number, y: number];

export function grid(text: string): string[][];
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

/** Cells use grid[y][x]; the factory creates each cell independently. */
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

export function inBounds<T>(map: readonly (readonly T[])[], x: number, y: number): boolean {
  return Number.isInteger(x) && Number.isInteger(y)
    && y >= 0 && y < map.length && x >= 0 && x < map[y].length;
}

const cardinalDirections: readonly Point[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const diagonalDirections: readonly Point[] = [[1, -1], [1, 1], [-1, 1], [-1, -1]];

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

/** All [x, y] coordinates whose cell matches the predicate (or equals the given value). */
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
