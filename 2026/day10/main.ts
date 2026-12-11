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

function part2(instructionLines: string[][], target: bigint): bigint {
  let intervals: Interval[] = [{ min: target, max: target }]

  for (let i = instructionLines.length - 1; i >= 0; i--) {
    const line = instructionLines[i]
    const firstValue = line[2]
    const constant = BigInt(firstValue === 'acc' ? line[4] : firstValue)
    const previousIntervals: Interval[] = []

    for (const interval of intervals) {
      // Undo the calculation for values where the condition is true.
      let min =
        firstValue === 'acc'
          ? interval.min - constant
          : constant - interval.max
      let max =
        firstValue === 'acc'
          ? interval.max - constant
          : constant - interval.min

      if (line.length === 9) {
        const limit = BigInt(line[8])

        if (line[7] === '<') {
          max = max < limit - 1n ? max : limit - 1n

          // The condition is false at and above the limit, so acc is unchanged.
          const skipMin = interval.min > limit ? interval.min : limit
          if (skipMin <= interval.max) {
            previousIntervals.push({ min: skipMin, max: interval.max })
          }
        } else {
          min = min > limit + 1n ? min : limit + 1n

          // The condition is false at and below the limit, so acc is unchanged.
          const skipMax = interval.max < limit ? interval.max : limit
          if (interval.min <= skipMax) {
            previousIntervals.push({ min: interval.min, max: skipMax })
          }
        }
      }

      if (min <= max) {
        previousIntervals.push({ min, max })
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
