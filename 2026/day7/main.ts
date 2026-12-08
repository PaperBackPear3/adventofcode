import { lines, readInput } from '../lib.ts'
import { CoordinateMap } from './coordinate-map.ts'

const input = lines(readInput(import.meta.dirname))
const coordinates = new CoordinateMap(input)
const unresolved = coordinates.resolvePositions()
// console.log(
//   [...coordinates].map(([name, entry]) => ({
//     name,
//     ...entry.definition,
//     position: entry.position,
//   })),
// )
console.log(coordinates.get('SHOVEL')?.position)
console.log(coordinates.get('X')?.position)
console.log(coordinates.get('GG')?.position)
console.log(coordinates.get('DFVGMW')?.position)
if (unresolved.length > 0) console.log('Unresolved positions:', unresolved)
