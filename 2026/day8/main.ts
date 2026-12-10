import { lines, readInput } from '../lib.ts'

const input = lines(readInput(import.meta.dirname)).map(
  (line) => line.split(':')[1]?.trim() ?? '',
)
const seed = input[0]
const passwordStart = Number(input[1])
const passwordLength = Number(input[2])

function extendsSeed(
  previousStepString: string,
  startingIndex: number,
): string {
  //start at index and take next index letters
  //once found append them reversed
  const lettersToCopy = previousStepString.substring(
    startingIndex,
    2 * startingIndex + 1,
  )

  return previousStepString + [...lettersToCopy].reverse().join('')
}

function part1(
  seed: string,
  passwordStart: number,
  passwordLength: number,
): string {
  let string = seed
  for (let steps = 0; string.length < passwordStart + passwordLength; steps++) {
    console.log('step: ' + steps + ' string: ' + string)
    string = extendsSeed(string, steps)
  }
  console.log('step: ' + 11 + ' string: ' + string)

  return string.substring(passwordStart - 1, passwordStart + passwordLength - 1)
}

function part2(
  seed: string,
  passwordStart: number,
  passwordLength: number,
): string {
  // const realStart = 100_000_000_000_000

  return part1(seed, passwordStart, passwordLength)
}

console.log('part 1:', part1(seed, passwordStart, passwordLength))
console.log('part 2:', part2(seed, passwordStart, passwordLength))
