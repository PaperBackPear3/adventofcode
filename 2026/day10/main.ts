import { lines, readInput, words } from '../lib.ts'

function resolveValue(value: string, acc: bigint): bigint {
  if (value === 'acc') return acc
  if (!/^[+-]?\d+$/.test(value)) throw new Error(`Invalid value: ${value}`)
  return BigInt(value)
}

function part1(instructionLines: string[][], acc: bigint): bigint {
  for (let i = instructionLines.length - 1; i >= 0; i--) {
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

type CandidatePath = {
  acc: bigint
  decisions: string[]
}

function conditionHolds(line: string[], acc: bigint): boolean {
  const [ifValue1, ifCondition, ifValue2] = line.slice(6)

  const left = resolveValue(ifValue1, acc)
  const right = resolveValue(ifValue2, acc)
  if (ifCondition === '<') return left < right
  if (ifCondition === '>') return left > right
  throw new Error(`Invalid condition operator: ${ifCondition}`)
}

function solvePreviousAcc(line: string[], result: bigint): bigint {
  const firstValue = line[2]
  const operation = line[3]
  const secondValue = line[4]

  if (firstValue === 'acc' && secondValue !== 'acc') {
    const constant = resolveValue(secondValue, 0n)
    if (operation === '+') return result - constant
    if (operation === '-') return result + constant
  } else if (firstValue !== 'acc' && secondValue === 'acc') {
    const constant = resolveValue(firstValue, 0n)
    if (operation === '+') return result - constant
    if (operation === '-') return constant - result
  }

  throw new Error(`Cannot solve for acc in instruction: ${line.join(' ')}`)
}

function part2(instructionLines: string[][], result: bigint): number {
  let paths: CandidatePath[] = [{ acc: result, decisions: [] }]

  for (let i = instructionLines.length - 1; i >= 0; i--) {
    const line = instructionLines[i]
    if (!line) throw new Error(`Missing instruction at line ${i + 1}`)

    const hasCondition = line.length === 9
    const nextPaths: CandidatePath[] = []
    for (const path of paths) {
      const previousAcc = solvePreviousAcc(line, path.acc)
      if (!hasCondition || conditionHolds(line, previousAcc)) {
        nextPaths.push({
          acc: previousAcc,
          decisions: [...path.decisions, `${i + 1}:run`],
        })
      }

      if (hasCondition && !conditionHolds(line, path.acc)) {
        nextPaths.push({
          acc: path.acc,
          decisions: [...path.decisions, `${i + 1}:skip`],
        })
      }
    }

    paths = nextPaths
  }

  return paths.length
}

console.log(part2(instructionLines, 2026n))
