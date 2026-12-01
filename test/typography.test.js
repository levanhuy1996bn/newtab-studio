import assert from 'node:assert/strict'
import test from 'node:test'
import {
  dailyQuote, layerText, localDay, maxTextLayers, maxTextLength, newTextLayer, randomQuote, readTextLayers, textEntries,
} from '../src/typography.js'

test('preserves multiline plain text, normalizes typography and rejects duplicate IDs', () => {
  const poem = 'Ánh nắng bên cửa\r\n<img src=x> & gió dịu'
  const corrupt = {
    id: 'poem', type: 'text', text: poem, font: 'url(https://example.test/font)', color: '#AABBCC',
    size: 999, weight: 505, spacing: -20, lineHeight: Infinity, rotation: -90, alignment: 'stretch',
  }
  const [clean, ...rest] = readTextLayers([null, corrupt, corrupt, { id: 'empty', type: 'text', text: '  ' }])
  assert.equal(clean.text, poem.replace('\r\n', '\n'))
  assert.equal(clean.font, 'serif')
  assert.equal(clean.color, '#aabbcc')
  assert.equal(clean.size, 84)
  assert.equal(clean.weight, 500)
  assert.equal(clean.spacing, -2)
  assert.equal(clean.lineHeight, 135)
  assert.equal(clean.rotation, -30)
  assert.equal(clean.alignment, 'center')
  assert.deepEqual(rest, [])
  assert.deepEqual(readTextLayers(undefined), [])
})

test('caps text length and layers while retaining insertion order', () => {
  const edited = Array.from({ length: maxTextLayers + 2 }, (_, index) => ({
    id: String(index), type: 'text', text: 'x'.repeat(maxTextLength + 10),
  }))
  const layers = readTextLayers(edited)
  assert.equal(layers.length, maxTextLayers)
  assert.equal(layers.at(-1).id, String(maxTextLayers - 1))
  assert.equal(layers[0].text.length, maxTextLength)
})

test('canvas text positions survive normalization while older text stays in the clock stack', () => {
  const base = { id: 'caption', type: 'text', text: 'Hello', placement: 'above' }
  const [legacy, positioned] = readTextLayers([
    base, { ...base, id: 'floating', position: { x: 36.5, y: 120 } },
  ])
  assert.equal(legacy.placement, 'above')
  assert.equal(legacy.position, undefined)
  assert.deepEqual(positioned.position, { x: 36.5, y: 100 })
})

test('daily quote follows the local calendar and locale; inserted templates remain editable', () => {
  const morning = localDay(new Date(2026, 10, 26, 0, 5))
  const evening = localDay(new Date(2026, 10, 26, 23, 55))
  const tomorrow = localDay(new Date(2026, 10, 27, 0, 0))
  const [daily] = readTextLayers([newTextLayer({ daily: true })])
  assert.equal(dailyQuote(morning), dailyQuote(evening))
  assert.notEqual(dailyQuote(morning), dailyQuote(tomorrow))
  assert.equal(layerText(daily, 'vi', morning), dailyQuote(morning).texts[1])
  assert.equal(layerText(daily, 'en', morning), dailyQuote(morning).texts[0])
  const entry = textEntries.find(({ kind }) => kind === 'poem')
  const template = newTextLayer({ entry, language: 'vi' })
  assert.equal(layerText(template, 'en', tomorrow), entry.texts[1])
  assert.equal(template.lineHeight, 165)
})

test('random quote excludes the previous choice when possible', () => {
  const previous = randomQuote(null, () => 0)
  assert.equal(previous.kind, 'quote')
  assert.notEqual(randomQuote(previous.id, () => 0).id, previous.id)
})

test('a 34-day quote cycle includes all 26 Scripture entries once with both languages', () => {
  const rotation = Array.from({ length: 34 }, (_, day) => dailyQuote(day))
  assert.equal(new Set(rotation.map((entry) => entry.id)).size, 34)
  assert.equal(rotation.filter((entry) => entry.source === 'scripture').length, 26)
  for (const entry of rotation) {
    assert.ok(entry.texts.every(Boolean))
    if (entry.source === 'scripture') assert.ok(entry.references.every(Boolean))
  }
  const passage = rotation.find((entry) => entry.id === 'scripture-see-the-father')
  assert.equal(passage.texts[1], 'Ai thấy Thầy là thấy Chúa Cha.')
  const newReferences = [
    ['scripture-do-not-worry', 'Matthew 6:34', 'Mt 6,34'],
    ['scripture-speck-and-beam', 'Matthew 7:3', 'Mt 7,3'],
    ['scripture-do-not-judge', 'Luke 6:37', 'Lc 6,37'],
    ['scripture-yes-and-no', 'Matthew 5:37', 'Mt 5,37'],
    ['scripture-from-within', 'Mark 7:20–23', 'Mc 7,20–23'],
    ['scripture-give-in-secret', 'Matthew 6:3–4', 'Mt 6,3–4'],
    ['scripture-fast-in-secret', 'Matthew 6:17–18', 'Mt 6,17–18'],
  ]
  for (const [id, en, vi] of newReferences) {
    assert.deepEqual(rotation.find((entry) => entry.id === id)?.references, [en, vi])
  }
  assert.equal(dailyQuote(34), rotation[0])
})
