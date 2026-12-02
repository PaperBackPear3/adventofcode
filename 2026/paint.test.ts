import assert from "node:assert/strict";
import { test } from "node:test";
import {
  paint, paintGrid, paintInput, paintMaze, paintPoints, paintRow, paintRows,
  paintTable, stripColors,
} from "./paint.ts";

const plain = { colors: false };
const colored = { colors: true };

test("colours reset and nested styles resume; plain mode has no ANSI", () => {
  assert.equal(paint("ok", "green", colored), "\x1b[32mok\x1b[0m");
  assert.equal(paint("ok", "green", plain), "ok");
  const nested = paint(`a${paint("b", "red", colored)}c`, "blue", colored);
  assert.equal(nested, "\x1b[34ma\x1b[31mb\x1b[0m\x1b[34mc\x1b[0m");
  assert.equal(stripColors(nested), "abc");
});

test("rows and grids support iterables, formatting and coordinate-aware colours", () => {
  assert.equal(paintRow(new Set([1, 2]), { separator: ", ", format: n => `${n * 2}` }), "2, 4");
  assert.equal(paintRows([[1, 2], [3, 4]]), "1 2\n3 4");
  assert.equal(paintRows([]), "");
  assert.equal(paintGrid([[1, 2], [3]], {
    ...colored,
    separator: " ",
    format: (value, x, y) => `${value + x + y}`,
    color: (_, x, y) => x === y ? "green" : undefined,
  }), "\x1b[32m1\x1b[0m 3\n4");
});

test("mazes preserve spaces and CRLF, apply palettes and validate path points", () => {
  assert.equal(paintMaze("S #\r\n..E\r\n", { ...plain, path: [[1, 1]] }), "S #\n.*E");
  assert.equal(paintMaze("ro", colored), paint("r", "red", colored) + paint("o", "orange", colored));
  assert.equal(paintMaze("x", { ...colored, palette: { x: "blue" } }), paint("x", "blue", colored));
  assert.equal(paintMaze([["constructor"]], colored), "constructor");
  assert.equal(paintMaze("", plain), "");
  assert.throws(() => paintMaze("ab\nc"), /same width/);
  assert.throws(() => paintMaze("S", { path: [[1, 0]] }), RangeError);
  assert.throws(() => paintMaze("S", { path: [[0.5, 0]] }), RangeError);
});

test("point plots handle offsets, duplicates, explicit bounds and invalid coordinates", () => {
  assert.equal(paintPoints([[-1, -1], [1, 0], [-1, -1]], plain), "#..\n..#");
  assert.equal(paintPoints([[0, 0]], { ...plain, bounds: [-1, -1, 1, 1], mark: "X", empty: " " }),
    "   \n X \n   ");
  assert.equal(paintPoints([], plain), "");
  assert.equal(paintPoints([], { ...plain, bounds: [0, 0, 1, 0] }), "..");
  assert.equal(paintPoints([[0, 0]], colored), paint("#", "cyan", colored));
  assert.throws(() => paintPoints([[0.5, 0]]), RangeError);
  assert.throws(() => paintPoints([[NaN, 0]]), RangeError);
  assert.throws(() => paintPoints([[2, 0]], { bounds: [0, 0, 1, 1] }), RangeError);
  assert.throws(() => paintPoints([], { bounds: [2, 0, 1, 1] }), RangeError);
});

test("tables align ANSI and multiline cells, fill missing cells and accept Maps", () => {
  const rows = [[paint("r", "red", colored), "12\n3"], ["blue"]];
  const expected = [
    "+------+-------+",
    "| Name | Count |",
    "+------+-------+",
    "| r    | 12    |",
    "|      | 3     |",
    "| blue |       |",
    "+------+-------+",
  ].join("\n");
  assert.equal(paintTable(rows, ["Name", "Count"], plain), expected);
  assert.equal(stripColors(paintTable(rows, ["Name", "Count"], colored)), expected);
  assert.equal(paintTable(new Map([["r", 2]]), [], plain), "+---+---+\n| r | 2 |\n+---+---+");
  assert.equal(paintTable([], [], plain), "");
  assert.equal(paintTable([], ["A"], plain), "+---+\n| A |\n+---+");
});

test("arbitrary input rendering supports Maps and cycles without ANSI in plain mode", () => {
  const value: { counts: Map<string, number>; self?: unknown } = { counts: new Map([["r", 2]]) };
  value.self = value;
  const output = paintInput(value, plain);
  assert.match(output, /Map\(1\)/);
  assert.match(output, /Circular/);
  assert.equal(stripColors(output), output);
  assert.notEqual(paintInput(42, colored), "42");
});
