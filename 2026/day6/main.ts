import { lines, readInput } from '../lib.ts'

let input = lines(readInput(import.meta.dirname))
input = input.map((value) => value.replace(/^\[|\]$/g, ''))
console.log(input)
function part1(input: string[]): string {
  return 'startVal'
}

function part2(input: string[]): number {
  return 0
}

console.log('part 1:', part1(input))
console.log('part 2:', part2(input))
