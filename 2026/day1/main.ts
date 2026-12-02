
import { readInput, lines } from "../lib.ts";

const input = readInput(import.meta.dirname);
const rows = lines(input);

function part1(rows: string[]): [string, number][] {
  const numberCount = new Map<string, number>();
  rows.forEach(line => {
    numberCount.set(line, Number(numberCount.get(line) ?? 0) + 1)
  })
  const byCount = [...numberCount.entries()].sort((a, b) => b[1] - a[1]); // most common first
  return byCount; // TODO

}

function countIds(rows: string[]): Map<string, number> {
  const numberCount = new Map<string, number>();
  for (const line of rows) {
    numberCount.set(line, (numberCount.get(line) ?? 0) + 1);
  }
  return numberCount;
}

function part2(rows: string[]): number {
  const leastCommon = [...countIds(rows)].sort((a, b) => a[1] - b[1]).slice(0, 3);
  return leastCommon.reduce((product, [id]) => product * Number(id), 1);
}

console.log("part 1:", part1(rows));
console.log("part 2:", part2(rows));
