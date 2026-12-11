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

const input = words(readInput(import.meta.dirname))

function part1(input: string[]): number {
  // The sum of all of these numbers (counting each distinct number only once) is 4268.
  // Considering just the buttons on the Elves' fancy microwave,
  // what is the sum of every number reachable in at most three button presses?
  // dati i bottoni dispobili (input) quali numeri riesco a generare (usndo max 3 click di bottone)?
  // 0 => nessun bottone premuto 1? 2? 3?...
  //es: 1: [9][oct][bksp] 9 => in ottale 11 => tolgo ultimo bit 1 ===> 3 click
  //es: 11: [9][oct] 9 => in ottale 11 ===> 2 click
  // posso fare tutte le possibili combinazioni partendo dai tasti di inizio [9] e vedere tutti gli altri cosa creano

  const translators = input.map(createTranslator)
  const combinations: { buttons: string[]; value: number }[] = []
  const numbers = new Set([0])

  function generate(value: number, sequence: string[], presses: number): void {
    if (presses === 3) return

    translators.forEach((translate, index) => {
      const nextValue = translate(value)
      const nextSequence = [...sequence, input[index]]
      combinations.push({ buttons: nextSequence, value: nextValue })
      numbers.add(nextValue)
      generate(nextValue, nextSequence, presses + 1)
    })
  }

  generate(0, [], 0)
  combinations.forEach(({ buttons, value }) => {
    console.log(`${buttons.join(' ')} => ${value}`)
  })

  console.log('numbers:', [...numbers])
  return [...numbers].reduce((sum, value) => sum + value, 0)
}

function part2(input: string[]): number {
  return 0
}

function append(value: number, digits: string): number {
  return Number(value === 0 ? digits : `${value}${digits}`)
}

function multiply(value: number, factor: number): number {
  return value * factor
}

function divide(value: number, divisor: number): number {
  return Math.floor(value / divisor)
}

function replaceDigits(value: number, from: string, to: string): number {
  return Number(value.toString().split(from).join(to))
}

function toOctal(value: number): number {
  return Number(value.toString(8))
}

function backspace(value: number): number {
  return Math.floor(value / 10)
}

function createTranslator(button: string): (value: number) => number {
  const appendMatch = button.match(/^\[(\d+)\]$/)
  if (appendMatch) {
    const digits = appendMatch[1]
    return (value) => append(value, digits)
  }

  const multiplyMatch = button.match(/^\[\*(\d+)\]$/)
  if (multiplyMatch) {
    const factor = Number(multiplyMatch[1])
    return (value) => multiply(value, factor)
  }

  const divideMatch = button.match(/^\[\/(\d+)\]$/)
  if (divideMatch) {
    const divisor = Number(divideMatch[1])
    return (value) => divide(value, divisor)
  }

  const replaceMatch = button.match(/^\[(\d+)->(\d+)\]$/)
  if (replaceMatch) {
    const [, from, to] = replaceMatch
    return (value) => replaceDigits(value, from, to)
  }

  if (button === '[oct]') return toOctal
  if (button === '[bksp]') return backspace
  throw new Error(`Unknown button: ${button}`)
}

console.log('part 1:', part1(input))
console.log('part 2:', part2(input))
