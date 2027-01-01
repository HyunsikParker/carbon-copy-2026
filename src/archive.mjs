import { records } from './records.mjs'
import { routeCopy, slots, leaders, meter, merge, reload, checkRain } from './rules.mjs'

const holds = [
  { id: '430821', state: 'active' },
  { id: '430812', state: 'canceled' },
]

// Each pair keeps the same question and premise. All scene data here is new.
const pages = [
  {
    key: 'last-cart', slug: 'book', subject: 'The book',
    question: 'Which copy goes on the van?',
    premise: 'Two readers reserved The North Stair. The one waiting for copy 430 812 just canceled.',
    control: 'Scan a copy',
    note: 'At 15:39 the reader canceled the large-print copy. The hardback still had an open question: which branch?',
    choices: ['430821', '430812'],
    make(id) {
      const result = routeCopy(id, holds)
      const pack = result === 'pack'
      return { label: id.slice(0, 3) + ' ' + id.slice(3), result, id,
        title: pack ? 'Pack this copy.' : 'Pull this copy.',
        why: pack ? 'The last two digits are 21. This reader still wants the book.' :
          'This number ends in 12. It matches the canceled hold.' }
    },
  },
  {
    key: 'slope-chime', slug: 'beat', subject: 'The beat',
    question: 'Did the cart stop?',
    premise: 'A sensor takes five speed readings, one second apart. Listen for the middle beat.',
    control: 'Third reading',
    note: 'At ten seconds the cart registered zero. At fourteen the sensor left a blank. Each slot got one beat.',
    choices: [0, null],
    make(value) {
      const values = [4, 2, value, 2, 4]
      const result = slots(values)[2]
      const stopped = result === 'stop'
      return { label: stopped ? '0 m/s' : 'No data', result, values,
        title: stopped ? 'A recorded stop.' : 'A missing reading.',
        why: stopped ? 'That low beep is a speed of zero. The sensor caught the cart at rest.' :
          'The third slot stays silent. The cart could have stopped or kept moving.' }
    },
  },
  {
    key: 'same-headline', slug: 'class', subject: 'The tests',
    question: 'Who led in both groups?',
    premise: 'East: 13 passes out of 20. West: 11 out of 20. In B, each room moves one pass from a first test to a retake.',
    control: 'Pass counts',
    note: 'Across 441 ways to split the same 130 passes, West led both groups 29 times. East always led overall.',
    choices: [0, 1],
    make(shift) {
      const rows = leaders([20, 13, 5, 3 - shift], [20, 11, 15, 8 - shift])
      const result = rows[0].leader === rows[1].leader ? rows[0].leader : 'Split'
      return { label: shift ? 'Shifted' : 'Original', result, rows,
        title: result + ' leads twice.',
        why: result === 'East' ? 'East has the higher pass rate on first tests and retakes. It also leads overall.' :
          'West leads on both rates. East still wins overall because it has more retakes, the group with higher pass rates.' }
    },
  },
  {
    key: 'bellwatt', slug: 'meter', subject: 'The meter',
    question: 'How much energy after five?',
    premise: 'A school closes at five. The meter adds 18 kWh from 3 to 7 pm. Power never tops 6 kW.',
    control: 'When demand peaks',
    note: 'A school closed at four. A 4:30 meter reading would cut the uncertainty from 60 kWh to at most 15.',
    choices: [[6, 6, 3, 3], [3, 3, 6, 6]],
    make(bins) {
      const scale = meter(bins, 6, 2)
      const result = scale.after
      const low = result === scale.possible[0]
      return { label: low ? 'Before 5' : 'After 5', result, bins, ...scale,
        title: result + ' kWh after five.',
        why: low ? 'At most 12 kWh fit before closing. That leaves at least 6 for the last two hours.' :
          'The last two hours can take 12 kWh at most. The same meter readings fit both schedules.' }
    },
  },
  {
    key: 'rowrelay', slug: 'cell', subject: 'The cell',
    question: 'Can the edits merge?',
    premise: 'Two copies of a rental list come back. One says seven chairs. The other says nine.',
    control: 'Original quantity',
    note: 'On row 001, one editor changed the tripod count and the other changed the room. The merge kept both edits.',
    choices: [7, 8],
    make(base) {
      const { kind: result, value } = merge(base, 7, 9)
      const clean = result === 'merge'
      return { label: base + ' chairs', result, base, value,
        title: clean ? 'Keep nine chairs.' : 'Ask the editors.',
        why: clean ? 'The first editor left seven alone. Only the second editor changed the count.' :
          'Both editors changed the count from eight. Neither file can settle the count.' }
    },
  },
  {
    key: 'untangle', slug: 'tick', subject: 'The tick',
    question: 'Will the tick survive a reload?',
    premise: 'A checklist opens with an empty box. You tick “Pack the cable.” The screen looks right either way.',
    control: 'Simulated save',
    note: 'A failed save left the checklist open. A text download gave the reader a copy to keep before closing the tab.',
    choices: [true, false],
    make(written) {
      const result = reload(false, true, written)
      return { label: written ? 'Saved' : 'Failed', result, written,
        title: result ? 'Still ticked.' : 'Back to empty.',
        why: result ? 'The browser wrote the change. A fresh tab can read it back.' :
          'The tick lived in the open tab. After a reload the last saved copy takes its place.' }
    },
  },
  {
    key: 'streamcheck', slug: 'rain', subject: 'The stream',
    question: 'Would you look again?',
    premise: 'A volunteer marks the stream clear. The rain gauge has a total for the last 48 hours.',
    control: 'Rain in two days',
    note: 'The field form compared a volunteer’s notes with rain near the stream. The volunteer could keep the original answer.',
    choices: [19, 20],
    make(rain) {
      const result = checkRain(true, rain)
      const ask = result === 'ask'
      return { label: rain + ' mm', rain, result,
        title: ask ? 'Take another look.' : 'No rain flag.',
        why: ask ? 'At 20 mm this rule asks the observer to check. The water can still be clear.' :
          'This check starts at 20 mm. The observer’s entry stays as written.' }
    },
  },
]

export const archive = pages.map(({ choices, make, ...page }, index) => {
  const { name, date, revision, from, to } = records[page.key]
  return {
    ...page, index, name, date, revision,
    source: `https://github.com/HyunsikParker/${page.key}/blob/${revision}/README.md#L${from}-L${to}`,
    faces: choices.map(make)
  }
})

export const number = n => String(n).padStart(2, '0')

export function dateLabel(date) {
  const months = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')
  const [, m, d] = date.split('-')
  return `${d} ${months[Number(m) - 1]}`
}

export function link(index, side) {
  return '#' + archive[index].slug + '-' + (side ? 'b' : 'a')
}

export function parse(hash) {
  for (const page of archive) {
    for (const side of [0, 1]) {
      if (hash === link(page.index, side)) return { index: page.index, side }
    }
  }
  return { index: 0, side: 0 }
}
