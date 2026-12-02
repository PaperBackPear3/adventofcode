



import { readInput, chars, positions, frequencies } from "../lib.ts";


const waypoints = positions("roygbv")
const input = chars(readInput(import.meta.dirname));
// console.log(waypoints)
function part1(waypoints: Map<string, number[]>, input: string[]): number {
  let distance = 0;
  let currentRobotPos = waypoints.get("r")?.[0];
  if (currentRobotPos === undefined) {
    throw new Error("Missing red starting waypoint");
  }
  for (const nextStep of input) {
    const nextPos = waypoints.get(nextStep)?.[0];
    if (nextPos === undefined) {
      throw new Error(`Unknown waypoint color: ${nextStep}`);
    }
    const steps = (nextPos - currentRobotPos + waypoints.size) % waypoints.size;
    distance += steps || waypoints.size;
    currentRobotPos = nextPos;
  }
  return distance;
}

function part2(waypoints: Map<string, number[]>, input: string[]): number {
  const letterCounts = frequencies(input)
  let inputReordered: string[] = []

  for (const point of waypoints) {
    if (point[0] === 'r') {
      const count = letterCounts.get(point[0]) ?? 0
      for (let i = 0; i < count; i++) {
        inputReordered.push(point[0])
      }
    } else {
      const count = letterCounts.get(point[0]) ?? 0
      for (let i = 0; i < count; i++) {
        // insert right after the r block: each new color lands before the previous ones → reversed order
        inputReordered.splice(letterCounts.get('r') ?? 0, 0, point[0])
      }
    }
  }


  return part1(waypoints, inputReordered);
}

console.log("part 1:", part1(waypoints, input));
console.log("part 2:", part2(waypoints, input));
