import type { Point } from '../lib.ts'

type PointDefinition =
  | { kind: 'at'; coordinates: Point }
  | { kind: 'relative'; offset: Point; from: string }
  | { kind: 'between'; endpoints: readonly [string, string] }

type CoordinateEntry = {
  definitions: PointDefinition[]
  position?: Point
}

type LinearEquation = {
  coefficients: Map<number, number>
  x: number
  y: number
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
    const names = new Set(this.keys())
    for (const entry of this.values()) {
      for (const definition of entry.definitions) {
        if (definition.kind === 'relative') names.add(definition.from)
        if (definition.kind === 'between') {
          names.add(definition.endpoints[0])
          names.add(definition.endpoints[1])
        }
      }
    }

    for (const name of names) {
      if (!this.has(name)) this.set(name, { definitions: [] })
    }

    const orderedNames = [...names].sort()
    const columns = new Map(orderedNames.map((name, index) => [name, index]))
    const equations: LinearEquation[] = []
    const addEquation = (
      terms: readonly (readonly [string, number])[],
      x: number,
      y: number,
    ) => {
      const coefficients = new Map<number, number>()
      for (const [name, coefficient] of terms) {
        const column = columns.get(name)!
        const updated = (coefficients.get(column) ?? 0) + coefficient
        if (updated === 0) coefficients.delete(column)
        else coefficients.set(column, updated)
      }
      equations.push({ coefficients, x, y })
    }

    for (const [name, entry] of this) {
      for (const definition of entry.definitions) {
        if (definition.kind === 'at') {
          addEquation([[name, 1]], ...definition.coordinates)
        } else if (definition.kind === 'relative') {
          addEquation(
            [
              [name, 1],
              [definition.from, -1],
            ],
            ...definition.offset,
          )
        } else {
          const [first, second] = definition.endpoints
          addEquation(
            [
              [name, 2],
              [first, -1],
              [second, -1],
            ],
            0,
            0,
          )
        }
      }
    }

    const epsilon = 1e-9
    const basis = new Map<number, LinearEquation>()
    for (const equation of equations) {
      const row: LinearEquation = {
        coefficients: new Map(equation.coefficients),
        x: equation.x,
        y: equation.y,
      }
      while (row.coefficients.size > 0) {
        const pivot = Math.min(...row.coefficients.keys())
        const coefficient = row.coefficients.get(pivot)!
        const existing = basis.get(pivot)
        if (existing) {
          for (const [column, value] of existing.coefficients) {
            const updated =
              (row.coefficients.get(column) ?? 0) - coefficient * value
            if (Math.abs(updated) < epsilon) row.coefficients.delete(column)
            else row.coefficients.set(column, updated)
          }
          row.x -= coefficient * existing.x
          row.y -= coefficient * existing.y
          continue
        }

        for (const [column, value] of row.coefficients) {
          row.coefficients.set(column, value / coefficient)
        }
        row.x /= coefficient
        row.y /= coefficient
        basis.set(pivot, row)
        break
      }

      if (
        row.coefficients.size === 0 &&
        (Math.abs(row.x) > epsilon || Math.abs(row.y) > epsilon)
      ) {
        throw new Error('Inconsistent coordinate definitions')
      }
    }

    const pivots = [...basis.keys()].sort((a, b) => a - b)
    for (let index = pivots.length - 1; index >= 0; index--) {
      const pivot = pivots[index]
      const row = basis.get(pivot)!
      for (let earlier = 0; earlier < index; earlier++) {
        const earlierRow = basis.get(pivots[earlier])!
        const coefficient = earlierRow.coefficients.get(pivot) ?? 0
        if (Math.abs(coefficient) < epsilon) continue
        for (const [column, value] of row.coefficients) {
          const updated =
            (earlierRow.coefficients.get(column) ?? 0) - coefficient * value
          if (Math.abs(updated) < epsilon) {
            earlierRow.coefficients.delete(column)
          } else {
            earlierRow.coefficients.set(column, updated)
          }
        }
        earlierRow.x -= coefficient * row.x
        earlierRow.y -= coefficient * row.y
      }
    }

    const pivotSet = new Set(pivots)
    for (const pivot of pivots) {
      const row = basis.get(pivot)!
      const hasFreeVariables = [...row.coefficients.keys()].some(
        (column) => column !== pivot && !pivotSet.has(column),
      )
      if (hasFreeVariables) continue

      const name = orderedNames[pivot]
      this.get(name)!.position = [row.x, row.y]
    }

    return [...this]
      .filter(([, entry]) => entry.position === undefined)
      .map(([name]) => name)
  }
}
