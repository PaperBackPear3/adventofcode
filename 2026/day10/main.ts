import { lines, readInput, words } from '../lib.ts'

function resolveValue(value: string, acc: bigint): bigint {
  if (value === 'acc') return acc
  if (!/^[+-]?\d+$/.test(value)) throw new Error(`Invalid value: ${value}`)
  return BigInt(value)
}

function part1(instructionLines: string[][], acc: bigint): bigint {
  for (let i = 0; i < instructionLines.length; i++) {
    const line = instructionLines[i]
    const [
      ,
      ,
      firstVal,
      operation,
      secondVal,
      ,
      ifValue1,
      ifCondition,
      ifValue2,
    ] = line

    if (line.length === 9) {
      const left = resolveValue(ifValue1, acc)
      const right = resolveValue(ifValue2, acc)
      const runCalc = ifCondition === '<' ? left < right : left > right
      if (!runCalc) continue
    }

    const left = resolveValue(firstVal, acc)
    const right = resolveValue(secondVal, acc)
    acc = operation === '+' ? left + right : left - right
  }
  return acc
}

const instructionLines = lines(readInput(import.meta.dirname)).map(words)
console.log(part1(instructionLines, 2026n).toString())

type Interval = {
  min: bigint
  max: bigint
}

type Bounds = {
  min?: bigint
  max?: bigint
}

type ConditionDomains = {
  run: Bounds[]
  skip: Bounds[]
}

function conditionDomains(line: string[]): ConditionDomains {
  const ifValue1 = line[6]
  const ifCondition = line[7]
  const ifValue2 = line[8]

  const limit = resolveValue(ifValue2, 0n)
  return ifCondition === '<'
    ? { run: [{ max: limit - 1n }], skip: [{ min: limit }] }
    : { run: [{ min: limit + 1n }], skip: [{ max: limit }] }
}

function intersect(interval: Interval, bounds: Bounds): Interval | undefined {
  const min =
    bounds.min === undefined || interval.min > bounds.min
      ? interval.min
      : bounds.min
  const max =
    bounds.max === undefined || interval.max < bounds.max
      ? interval.max
      : bounds.max
  return min <= max ? { min, max } : undefined
}

function normalizeIntervals(intervals: Interval[]): Interval[] {
  intervals.sort((a, b) => (a.min < b.min ? -1 : a.min > b.min ? 1 : 0))
  const normalized: Interval[] = []

  for (const interval of intervals) {
    const last = normalized.at(-1)
    if (last && interval.min <= last.max + 1n) {
      last.max = last.max > interval.max ? last.max : interval.max
    } else {
      normalized.push({ ...interval })
    }
  }

  return normalized
}

function solvePreviousInterval(line: string[], result: Interval): Interval {
  const firstValue = line[2]
  const operation = line[3]
  const secondValue = line[4]

  if (firstValue === 'acc' && operation === '+') {
    const constant = resolveValue(secondValue, 0n)
    return { min: result.min - constant, max: result.max - constant }
  }
  if (firstValue !== 'acc' && operation === '-' && secondValue === 'acc') {
    const constant = resolveValue(firstValue, 0n)
    return { min: constant - result.max, max: constant - result.min }
  }

  throw new Error(`Cannot solve for acc in instruction: ${line.join(' ')}`)
}

function part2(instructionLines: string[][], result: bigint): bigint {
  let intervals: Interval[] = [{ min: result, max: result }]

  for (let i = instructionLines.length - 1; i >= 0; i--) {
    const line = instructionLines[i]

    const domains =
      line.length === 9 ? conditionDomains(line) : { run: [{}], skip: [] }
    const previousIntervals: Interval[] = []
    for (const interval of intervals) {
      const previousIfRun = solvePreviousInterval(line, interval)
      for (const bounds of domains.run) {
        const candidate = intersect(previousIfRun, bounds)
        if (candidate) previousIntervals.push(candidate)
      }

      for (const bounds of domains.skip) {
        const candidate = intersect(interval, bounds)
        if (candidate) previousIntervals.push(candidate)
      }
    }

    intervals = normalizeIntervals(previousIntervals)
  }

  const count = intervals.reduce(
    (sum, interval) => sum + interval.max - interval.min + 1n,
    0n,
  )
  return count
}

console.log(part2(instructionLines, 2026n).toString())
