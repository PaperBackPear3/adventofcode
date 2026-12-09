import { grid, lines, readInput } from '../lib.ts'

// # is an obstruction; no traces can pass through this tile.
// . is a damaged trace. A trace clearly was supposed to be here, but you can't tell what shape it needs to be.
// | is a vertical trace. It connects to the tiles above and below it.
// - is a horizontal trace. It connects to its left and right.
// The last four types of tiles are all corner-shaped traces:
// F connects to the tile below it and the tile to the right.
// 7 connects to the tile below it and the tile to the left.
// L connects to the tile above it and the tile to the right.
// J connects to the tile above it and the tile to the left.

// | takes 2 microseconds to print.
// - takes 3 microseconds to print.
// F takes 5 microseconds to print.
// 7 takes 7 microseconds to print.
// L takes 11 microseconds to print.
// J takes 13 microseconds to print.

// However, these are only the base print times;
// to find the actual print time of a tile,
// you need to multiply the base print time by the tile's position factor.
// The position factor starts at 1;
// it goes up by 1 for each tile between this tile and the top edge of the board,
// and it goes up by 1000 for each tile between this tile and the left edge of the board.

type Direction = 'up' | 'right' | 'down' | 'left'
type TileValue = '#' | '.' | '|' | '-' | 'F' | '7' | 'L' | 'J'
type PipeValue = '|' | '-' | 'F' | '7' | 'L' | 'J'

const directions: Direction[] = ['up', 'right', 'down', 'left']
const pipeValues: PipeValue[] = ['|', '-', 'F', '7', 'L', 'J']
const oppositeDirection: Record<Direction, Direction> = {
  up: 'down',
  right: 'left',
  down: 'up',
  left: 'right',
}

const tileDetails: Record<
  TileValue,
  { printTime: number | null; connections: readonly Direction[] | null }
> = {
  '#': { printTime: null, connections: [] },
  '.': { printTime: null, connections: null },
  '|': { printTime: 2, connections: ['up', 'down'] },
  '-': { printTime: 3, connections: ['left', 'right'] },
  F: { printTime: 5, connections: ['down', 'right'] },
  '7': { printTime: 7, connections: ['down', 'left'] },
  L: { printTime: 11, connections: ['up', 'right'] },
  J: { printTime: 13, connections: ['up', 'left'] },
}

class Tile {
  value: TileValue
  printTime: number | null = null
  connections: readonly Direction[] | null = null
  possibleConnections: readonly Direction[] = []

  constructor(value: TileValue) {
    this.value = value
    this.updateDetails(value)
  }

  setValue(value: TileValue) {
    this.value = value
    this.updateDetails(value)
  }

  private updateDetails(value: TileValue) {
    const details = tileDetails[value]
    this.printTime = details.printTime
    this.connections = details.connections
    this.possibleConnections = details.connections ?? []
  }
}

const input: Tile[][] = grid(readInput(import.meta.dirname)).map((row) =>
  row.map((value) => new Tile(value as TileValue)),
)

function getNeighbor(
  row: number,
  column: number,
  direction: Direction,
): Tile | undefined {
  switch (direction) {
    case 'up':
      return input[row - 1]?.[column]
    case 'right':
      return input[row]?.[column + 1]
    case 'down':
      return input[row + 1]?.[column]
    case 'left':
      return input[row]?.[column - 1]
  }
}

let changed: boolean
do {
  changed = false
  const resolvedTiles: { tile: Tile; value: PipeValue }[] = []

  for (let row = 0; row < input.length; row++) {
    for (let column = 0; column < input[row].length; column++) {
      const tile = input[row][column]
      if (tile.value !== '.') continue

      tile.possibleConnections = directions.filter((direction) => {
        const neighbor = getNeighbor(row, column, direction)
        return (
          neighbor !== undefined &&
          (neighbor.connections === null ||
            neighbor.connections.includes(oppositeDirection[direction]))
        )
      })

      const requiredConnections = directions.filter(
        (direction) =>
          getNeighbor(row, column, direction)?.connections?.includes(
            oppositeDirection[direction],
          ) ?? false,
      )
      const matches = pipeValues.filter((value) => {
        const connections = tileDetails[value].connections
        return (
          connections !== null &&
          connections.every((direction) =>
            tile.possibleConnections.includes(direction),
          ) &&
          requiredConnections.every((direction) =>
            connections.includes(direction),
          )
        )
      })

      if (matches.length === 1) {
        resolvedTiles.push({ tile, value: matches[0] })
      }
    }
  }

  for (const { tile, value } of resolvedTiles) {
    tile.setValue(value)
    changed = true
  }
} while (changed)

const timeToPrint = input.map((row, y) =>
  row.map((tile, x) => {
    return tile.printTime === null
      ? 0
      : tile.printTime * (1 + y + 1000 * x)
  }),
)

const totalPrintTime = timeToPrint
  .flat()
  .reduce((total, tileTime) => total + tileTime, 0)

console.log(
  input.map((row) => row.map((tile) => tile.value).join('')).join('\n'),
)
console.log(totalPrintTime)

function part1(input: string[][]): number {
  return 0
}

// function part2(

// ): string {

// }
