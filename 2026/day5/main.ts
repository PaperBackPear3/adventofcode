import { readInput, grid, positionsInGrid, type Point, words } from '../lib.ts'
import { paintGrid } from '../paint.ts'

// [A]: When pressed, appends A to the displayed value.
// (If the displayed value was 0, it is replaced with A instead.) So,
// if the screen currently shows 0, pushing [3] once would change the value to 3,
// and pushing it a second time would change the value to 33.

// [*A]: When pressed, multiplies the displayed value by A.
// If the screen currently shows 0, pushing [*11] once would leave the value as 0;
// if the screen currently shows 123, pushing [*11] would change the value to 1353.

// [/A]: When pressed, divides the displayed value by A, rounded down.
// If the screen currently shows 118, pushing [/7] would change the value to 16;
// pushing [/7] again would change the value to 2.

// [A->B]: When pressed, replaces all instances of A in the displayed value with B.
// If the screen currently shows 101, pushing [1->8] would change the value to 808.
// If the screen currently shows 0, pushing [0->8] would change the value to 8.

// [oct]: When pressed, replaces the displayed value with the digits of its octal representation.
// If the screen currently shows 123, pushing [oct] would change the value to 173;
// pushing [oct] a second time would change the value to 255.

// [bksp]: When pressed, removes the rightmost digit of the displayed value.
// (If the displayed value only had one digit, the value becomes 0 instead.)
// If the screen currently shows 26, pushing [bksp] would change the value to 2;
// pushing [bksp] a second time would change the value to 0, and pushing [bksp] again would leave the value as 0.

let input = words(readInput(import.meta.dirname))
input = input.map((value) => value.replace(/^\[|\]$/g, ''))
console.log(input)
function part1(input: string[]): string {
  let startVal: string = '0'
  input.forEach((rule) => {
    if (rule.charCodeAt(0) === '*'.charCodeAt(0)) {
      startVal = String(BigInt(startVal) * BigInt(rule.slice(1)))
    } else if (rule.charCodeAt(0) === '/'.charCodeAt(0)) {
      startVal = String(BigInt(startVal) / BigInt(rule.slice(1)))
    } else if (rule.charCodeAt(1) === '-'.charCodeAt(0)) {
      const A = rule[0]
      const B = rule.charAt(3)
      const digits = startVal.split('')
      for (let a = 0; a < digits.length; a++) {
        if (digits[a] === A) {
          digits.splice(a, 1, B)
        }
      }
      startVal = digits.join('')
    } else if (rule.charCodeAt(0) === 'b'.charCodeAt(0)) {
      startVal = startVal.length > 1 ? startVal.slice(0, -1) : '0'
    } else if (rule.charCodeAt(0) === 'o'.charCodeAt(0)) {
      startVal = BigInt(startVal).toString(8)
    } else {
      if (startVal === '0') {
        startVal = rule
      } else {
        startVal += rule
      }
    }
  })
  return startVal
}

function part2(input: string[]): number {
  return 0
}

console.log('part 1:', part1(input))
console.log('part 2:', part2(input))
