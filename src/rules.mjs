// Small teaching models, not imports from the archived apps.
export function routeCopy(id, holds) {
  const found = holds.filter(row => row.id === id)
  if (found.length !== 1) return 'check'
  if (found[0].state === 'canceled') return 'pull'
  return found[0].state === 'active' ? 'pack' : 'check'
}

// Positions are time slots. Filtering out blanks would shorten the trip.
export function slots(values) {
  return values.map(value => {
    if (value === null) return 'gap'
    if (!Number.isFinite(value) || value < 0) throw new RangeError('Expected a speed or null')
    return value === 0 ? 'stop' : 'motion'
  })
}

// Count successes in the first group. The balance belongs to the second.
function split(room) {
  const [size, passes, newSize, first] = room
  const rest = passes - first
  if (![size, passes, newSize, first].every(Number.isSafeInteger) ||
      newSize <= 0 || size <= newSize || first < 0 || first > newSize ||
      rest < 0 || rest > size - newSize) throw new RangeError('Inconsistent counts')
  return [[first, newSize], [rest, size - newSize]]
}

export function leaders(east, west) {
  const e = split(east), w = split(west)
  return e.map(([a, b], i) => {
    const [c, d] = w[i]
    const difference = BigInt(a) * BigInt(d) - BigInt(c) * BigInt(b)
    return { east: [a, b], west: [c, d], leader: difference > 0 ? 'East' : difference < 0 ? 'West' : 'Tie' }
  })
}

// One-hour bins, constant ceiling, and a single closing time on a bin boundary.
export function bounds(total, cap, before, after) {
  if (![total, cap, before, after].every(n => Number.isSafeInteger(n) && n >= 0) ||
      total > cap * (before + after)) throw new RangeError('Impossible reading')
  return [Math.max(0, total - cap * before), Math.min(total, cap * after)]
}

export function meter(bins, cap, close) {
  const sum = xs => xs.reduce((a, b) => a + b, 0)
  if (bins.some(n => !Number.isSafeInteger(n) || n < 0 || n > cap)) throw new RangeError('Invalid bin')
  const total = sum(bins)
  const possible = bounds(total, cap, close, bins.length - close)
  return { total, possible, after: sum(bins.slice(close)) }
}

// A single shared CSV cell. The files have already been matched by row ID.
export function merge(base, a, b) {
  if (a === b || b === base) return { kind: 'merge', value: a }
  if (a === base) return { kind: 'merge', value: b }
  return { kind: 'conflict', value: null }
}

export function reload(previous, visible, written) {
  return written ? visible : previous
}

// This flag models one project's prompt for a second look, not water quality.
export function checkRain(clear, millimeters) {
  if (!Number.isFinite(millimeters) || millimeters < 0) return 'unavailable'
  return clear && millimeters >= 20 ? 'ask' : 'keep'
}
