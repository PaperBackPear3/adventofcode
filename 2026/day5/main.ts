import { readInput, words } from '../lib.ts'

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

function part1(input: string[]): number {
  let sum: number = 0

  // The sum of all of these numbers (counting each distinct number only once) is 4268.
  // Considering just the buttons on the Elves' fancy microwave,
  // what is the sum of every number reachable in at most three button presses?
  // dati i bottoni dispobili (input) quali numeri riesco a generare (usndo max 3 click di bottone)?
  // 0 => nessun bottone premuto 1? 2? 3?...
  //es: 1: [9][oct][bksp] 9 => in ottale 11 => tolgo ultimo bit 1 ===> 3 click
  //es: 11: [9][oct] 9 => in ottale 11 ===> 2 click
  // posso fare tutte le possibili combinazioni partendo dai tasti di inizio [9] e vedere tutti gli altri cosa creano
  const validStarts = input.filter((value) => /^\d+$/.test(value))
  validStarts.map((start) => {
    for (let i = 0; i < 2; i++) {}
  })
  return sum
}

function part2(input: string[]): number {
  return 0
}

console.log('part 1:', part1(input))
console.log('part 2:', part2(input))
