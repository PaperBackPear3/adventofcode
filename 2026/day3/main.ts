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
  const trees = positionsInGrid(input).get('#') ?? []
  const treeSet = new Set<string>()

  for (const [x, y] of trees) {
    treeSet.add(`${x},${y}`)
  }

  const seen = new Set<string>()

  for (let aIndex = 0; aIndex < trees.length; aIndex++) {
    const [ax, ay] = trees[aIndex]

    for (let bIndex = aIndex + 1; bIndex < trees.length; bIndex++) {
      const [bx, by] = trees[bIndex]
      const dx = bx - ax
      const dy = by - ay

      for (const side of [-1, 1]) {
        const cx = ax - dy * side
        const cy = ay + dx * side
        const d = [bx + cx - ax, by + cy - ay]

        if (!treeSet.has(`${cx},${cy}`) || !treeSet.has(`${d[0]},${d[1]}`)) {
          continue
        }

        const key = [[ax, ay], [bx, by], [cx, cy], d]
          .sort((a, b) => a[1] - b[1] || a[0] - b[0])
          .map(point => `${point[0]},${point[1]}`)
          .join('|')
        seen.add(key)
      }
    }
  }
  return seen.size
}

console.log('part 1:', part1(input))
console.log('part 2:', part2(input))
