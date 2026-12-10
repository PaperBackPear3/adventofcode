import { readInput, grid, positionsInGrid, type Point } from '../lib.ts'
import { paintGrid } from '../paint.ts'

const input = grid(readInput(import.meta.dirname))
console.log(paintGrid(input))
function part1(input: string[][]): number {
  let count = 0
  for (let y = 0; y < input.length; y++) {
    for (let x = 0; x < input.length - 1; x++) {
      if (input[y][x] === '#') {
        // se trovo un albero scorro tutta la riga cercando tutti gli altri alberi
        for (let internalX = x + 1; internalX < input.length; internalX++) {
          if (input[y][internalX] === '#') {
            const newY = y + (internalX - x)
            if (
              newY < input.length &&
              input[newY][x] === '#' &&
              input[newY][internalX] === '#'
            ) {
              count++
            }
          }
        }
      }
    }
  }
  return count
}

function part2(input: string[][]): number {
  let count = 0
  for (let y = 0; y < input.length; y++) {
    for (let x = 0; x < input.length - 1; x++) {
      if (input[y][x] === '#') {
        // se trovo un albero scorro tutta la riga cercando tutti gli altri alberi
        for (let internalX = x + 1; internalX < input.length; internalX++) {
          if (input[y][internalX] === '#') {
            const newY = y + (internalX - x)
            if (
              newY < input.length &&
              input[newY][x] === '#' &&
              input[newY][internalX] === '#'
            ) {
              count++
            }
          }
        }
      }
    }
  }
  return count
}

console.log('part 1:', part1(input))
console.log('part 2:', part2(input))
