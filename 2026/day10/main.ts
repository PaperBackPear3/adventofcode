import { lines, readInput, words } from '../lib.ts'

function resolveValue(value: string, acc: bigint): bigint {
  if (value === 'acc') return acc
  if (!/^[+-]?\d+$/.test(value)) throw new Error(`Invalid value: ${value}`)
  return BigInt(value)
}

function part1(instructionLines: string[][], acc: bigint): bigint {
  for (let i = instructionLines.length - 1; i >= 0; i--) {
    const line = instructionLines[i]
    const [, , firstVal, operation, secondVal, , ifValue1, ifCondition, ifValue2] = line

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

function part2(instructionLines: string[][], result: number): number {


  let validStardID = 0
  for (let i = instructionLines.length - 1; i >= 0; i--) {
    const line = instructionLines[i]
    let [targetResult, equals, firstVal, operation, secondVal, ifKeyword, ifValue1, ifCondition, ifValue2] = line

    if (i === instructionLines.length - 1) {
      targetResult = result.toString()
    }
    // if (line.length === 9) {
    //   const left = resolveValue(ifValue1, acc)
    //   const right = resolveValue(ifValue2, acc)
    //   const runCalc = ifCondition === '<' ? left < right : left > right
    //   if (!runCalc) continue
    // }

    // const left = resolveValue(firstVal, acc)
    // const right = resolveValue(secondVal, acc)
    // acc = operation === '+' ? left + right : left - right
  }
  return validStardID
}

console.log(part2(instructionLines, 2026).toString())
