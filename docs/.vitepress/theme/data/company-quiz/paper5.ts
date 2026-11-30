// Manulife Paper V training bank, source: 2024 edition, revised January 2025.
// The uploader confirmed authorization to publish the Manulife company PDF question bank.
import one from './paper5-part1.json'
import two from './paper5-part2.json'
import three from './paper5-part3.json'
import four from './paper5-part4.json'
import five from './paper5-part5.json'

export default {
  edition: 'ML-P5-2025-01',
  questions: [...one, ...two, ...three, ...four, ...five]
}
