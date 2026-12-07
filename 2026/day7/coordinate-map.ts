import type { Point } from '../lib.ts'

type PointDefinition =
  | { kind: 'at'; coordinates: Point }
  | { kind: 'relative'; offset: Point; from: string }
  | { kind: 'between'; endpoints: readonly [string, string] }

type CoordinateEntry = {
  definitions: PointDefinition[]
  position?: Point
}

function parsePoint(value: string, lineNumber: number): Point {
  const match = /^([+-]?\d+),([+-]?\d+)$/.exec(value)
  if (!match) {
    throw new Error(`Invalid coordinates on line ${lineNumber}: "${value}"`)
  }
  return [Number(match[1]), Number(match[2])]
}

export class CoordinateMap extends Map<string, CoordinateEntry> {
  constructor(instructions: readonly string[]) {
    super()

    instructions.forEach((line, index) => {
      const tokens = line.trim().split(/\s+/)
      if (tokens.length === 1 && tokens[0] === '') return

      const [name, is, ...details] = tokens
      const lineNumber = index + 1
      if (!name || is !== 'is') {
        throw new Error(`Invalid instruction on line ${lineNumber}: "${line}"`)
      }

      let definition: PointDefinition
      if (details[0] === 'at' && details.length === 2) {
        definition = {
          kind: 'at',
          coordinates: parsePoint(details[1], lineNumber),
        }
      } else if (details[1] === 'from' && details.length === 3) {
        definition = {
          kind: 'relative',
          offset: parsePoint(details[0], lineNumber),
          from: details[2],
        }
      } else if (
        details[0] === 'between' &&
        details.length === 4 &&
        details[2] === 'and'
      ) {
        definition = { kind: 'between', endpoints: [details[1], details[3]] }
      } else {
        throw new Error(`Invalid instruction on line ${lineNumber}: "${line}"`)
      }

      const existing = this.get(name)
      if (existing) {
        existing.definitions.push(definition)
      } else {
        const entry: CoordinateEntry = { definitions: [definition] }
        if (definition.kind === 'at') entry.position = definition.coordinates
        this.set(name, entry)
      }
    })
  }

  resolvePositions(): string[] {
    let changed = true
    while (changed) {
      changed = false
      for (const [name, entry] of this) {
        for (const definition of entry.definitions) {
          let position: Point | undefined
          if (definition.kind === 'at') {
            position = definition.coordinates
          } else if (definition.kind === 'relative') {
            const origin = this.get(definition.from)?.position
            if (origin) {
              position = [
                origin[0] + definition.offset[0],
                origin[1] + definition.offset[1],
              ]
            }
          } else {
            const [first, second] = definition.endpoints
            const firstPosition = this.get(first)?.position
            const secondPosition = this.get(second)?.position
            if (firstPosition && secondPosition) {
              position = [
                (firstPosition[0] + secondPosition[0]) / 2,
                (firstPosition[1] + secondPosition[1]) / 2,
              ]
            }
          }

          if (position) {
            if (entry.position === undefined) {
              entry.position = position
              changed = true
            } else if (
              position[0] !== entry.position[0] ||
              position[1] !== entry.position[1]
            ) {
              throw new Error(`Inconsistent definitions for point "${name}"`)
            }
          }
        }
      }
    }

    return [...this]
      .filter(([, entry]) => entry.position === undefined)
      .map(([name]) => name)
  }
}
