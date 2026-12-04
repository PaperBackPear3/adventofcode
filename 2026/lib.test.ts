import assert from "node:assert/strict";
import { test } from "node:test";
import {
  blocks, chars, createGrid, cyclic, findInGrid, frequencies, gcd, grid, groupBy, groupByCol,
  groupByRow, inBounds, intRows, ints, lcm, lines, manhattanDistance, mergeRanges, neighbors,
  positions, positionsInGrid, words,
} from "./lib.ts";

test("input parsers handle separators, signs, empty input, and CRLF", () => {
  assert.deepEqual(lines("a\r\n\r\nb"), ["a", "", "b"]);
  assert.deepEqual(lines("a\n\nb\n"), ["a", "", "b", ""]);
  assert.deepEqual(ints("x=-12, y=3; 0"), [-12, 3, 0]);
  assert.deepEqual(chars("roygbv"), ["r", "o", "y", "g", "b", "v"]);
  assert.deepEqual(chars("a\u{1f600}"), ["a", "\u{1f600}"]);
  assert.deepEqual(words(" a\tb\r\nc "), ["a", "b", "c"]);
  assert.deepEqual(blocks("\r\n a\r\nb\r\n \r\n\r\nc\r\n"), [" a\nb", "c"]);
  assert.deepEqual(intRows("1 -2\r\n3,4\r\n"), [[1, -2], [3, 4]]);
  assert.deepEqual(intRows("1\n\n2"), [[1], [], [2]]);
  for (const parse of [ints, chars, words, blocks, intRows]) {
    assert.deepEqual(parse(""), []);
  }
});

test("frequency and grouping maps accept iterables and preserve key identity", () => {
  assert.deepEqual([...frequencies("roygbvroygbv")], [
    ["r", 2], ["o", 2], ["y", 2], ["g", 2], ["b", 2], ["v", 2],
  ]);
  const key = {};
  assert.equal(frequencies([key, {}, key]).get(key), 2);
  const items = [{ kind: "a", id: 1 }, { kind: "b", id: 2 }, { kind: "a", id: 3 }];
  assert.deepEqual([...groupBy(items.values(), item => item.kind)], [
    ["a", [items[0], items[2]]], ["b", [items[1]]],
  ]);
  assert.equal(frequencies([]).size, 0);
  assert.equal(groupBy([], value => value).size, 0);
});

test("grids preserve spaces, map cells with coordinates, and reject ragged rows", () => {
  assert.deepEqual(grid("r \r\nyv\r\n"), [["r", " "], ["y", "v"]]);
  assert.deepEqual(grid("12\n34", (char, x, y) => Number(char) + x + y), [[1, 3], [4, 6]]);
  assert.deepEqual(grid(""), []);
  assert.deepEqual(grid("\n"), []);
  assert.deepEqual(grid("a\u{1f600}\nbc"), [["a", "\u{1f600}"], ["b", "c"]]);
  assert.throws(() => grid("ab\nc"), /same width/);
});

test("grid factories produce independent cells and reject invalid dimensions", () => {
  const map = createGrid(2, 2, (x, y) => ({ x, y, visited: false }));
  map[0][0].visited = true;
  assert.equal(map[0][1].visited, false);
  assert.equal(map[1][0].visited, false);
  assert.deepEqual(map[1][1], { x: 1, y: 1, visited: false });
  assert.deepEqual(createGrid(0, 2, () => 0), [[], []]);
  assert.deepEqual(createGrid(2, 0, () => 0), []);
  for (const dimension of [-1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => createGrid(dimension, 2, () => 0), RangeError);
    assert.throws(() => createGrid(2, dimension, () => 0), RangeError);
  }
});

test("bounds and neighbors handle edges, diagonals, and invalid origins", () => {
  const map = createGrid(3, 3, () => 0);
  assert.equal(inBounds(map, 2, 2), true);
  for (const [x, y] of [[-1, 0], [3, 0], [0, 3], [0.5, 0], [0, NaN]]) {
    assert.equal(inBounds(map, x, y), false);
    assert.throws(() => neighbors(map, x, y), RangeError);
  }
  assert.deepEqual(neighbors(map, 1, 1), [[1, 0], [2, 1], [1, 2], [0, 1]]);
  assert.deepEqual(neighbors(map, 0, 0, true), [[1, 0], [0, 1], [1, 1]]);
  assert.equal(neighbors(map, 1, 1, true).length, 8);
  assert.deepEqual(neighbors([[1]], 0, 0), []);
  assert.equal(inBounds([], 0, 0), false);
});

test("positions, cyclic access, and grid search", () => {
  assert.deepEqual(positions("roygbvro").get("r"), [0, 6]);
  assert.equal(positions("").size, 0);
  assert.equal(cyclic("roygbv", 7), "o");
  assert.equal(cyclic("roygbv", -1), "v");
  assert.throws(() => cyclic("", 0), RangeError);
  const map = grid("r.y\n.rv");
  assert.deepEqual(findInGrid(map, "r"), [[0, 0], [1, 1]]);
  assert.deepEqual(findInGrid(map, (cell, x) => cell !== "." && x === 2), [[2, 0], [2, 1]]);
});

test("grid positions group every value by row-major [x, y] coordinates", () => {
  assert.deepEqual([...positionsInGrid(grid("#..\n.##"))], [
    ["#", [[0, 0], [1, 1], [2, 1]]],
    [".", [[1, 0], [2, 0], [0, 1]]],
  ]);
});

test("grid positions handle empty and ragged grids and preserve key identity", () => {
  const first = {};
  const second = {};
  const map: readonly (readonly object[])[] = [[first, second], [], [second, first]];
  const result = positionsInGrid(map);
  assert.deepEqual(result.get(first), [[0, 0], [1, 2]]);
  assert.deepEqual(result.get(second), [[1, 0], [0, 2]]);
  assert.equal(result.get({}), undefined);
  assert.equal(positionsInGrid([]).size, 0);
});

test("point grouping separates rows and columns and preserves input order and identity", () => {
  const points = [[3, 2], [1, 0], [1, 2], [-1, -2]] as const;
  const input = [...points, points[0]];
  const rows = groupByRow(input.values());
  const cols = groupByCol(input.values());
  assert.deepEqual([...rows], [
    [2, [points[0], points[2], points[0]]],
    [0, [points[1]]],
    [-2, [points[3]]],
  ]);
  assert.deepEqual([...cols], [
    [3, [points[0], points[0]]],
    [1, [points[1], points[2]]],
    [-1, [points[3]]],
  ]);
  assert.equal(rows.get(2)?.[0], points[0]);
  assert.equal(cols.get(3)?.[0], points[0]);
  assert.equal(groupByRow([]).size, 0);
  assert.equal(groupByCol([]).size, 0);
});

test("Manhattan distance handles direction and negative coordinates", () => {
  assert.equal(manhattanDistance([1, 2], [4, 6]), 7);
  assert.equal(manhattanDistance([4, 6], [1, 2]), 7);
  assert.equal(manhattanDistance([-2, 3], [1, -1]), 7);
  assert.equal(manhattanDistance([1, 1], [1, 1]), 0);
});

test("GCD and LCM handle signs, zero, multiple values, and unsafe inputs", () => {
  assert.equal(gcd(54, 24), 6);
  assert.equal(gcd(-54, 24), 6);
  assert.equal(gcd(0, 0), 0);
  assert.equal(lcm(3, 4, 5), 60);
  assert.equal(lcm(-6, 8), 24);
  assert.equal(lcm(0, 8), 0);
  assert.equal(lcm(), 1);
  assert.throws(() => gcd(1.5, 2), RangeError);
  assert.throws(() => lcm(Number.MAX_SAFE_INTEGER, 2), RangeError);
});

test("inclusive range merging sorts, merges overlap and adjacency, and preserves input", () => {
  const input = [[8, 10], [1, 3], [3, 5], [-2, -2], [12, 12]] as const;
  assert.deepEqual(mergeRanges(input), [[-2, -2], [1, 5], [8, 10], [12, 12]]);
  assert.deepEqual(input, [[8, 10], [1, 3], [3, 5], [-2, -2], [12, 12]]);
  assert.deepEqual(mergeRanges([]), []);
  assert.deepEqual(mergeRanges([[Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER]]), [
    [Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
  ]);
  assert.throws(() => mergeRanges([[2, 1]]), RangeError);
  assert.throws(() => mergeRanges([[0.5, 2]]), RangeError);
});
