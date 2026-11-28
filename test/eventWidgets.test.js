import assert from 'node:assert/strict'
import test from 'node:test'
import { countdownIsSoon, eventTime, eventTimeLeft, readWidget } from '../src/widgetModel.js'
import { duplicateLayers, readCanvas } from '../src/canvasModel.js'
import { insertPreset, insertWidget } from '../src/widgetLayouts.js'
import { forecastUrl, readForecast } from '../src/weather.js'

test('event countdown validates calendar dates and stays at zero after the deadline', () => {
  assert.equal(readWidget('eventCountdown', { date: '2030-02-29', time: '24:00' }).date, '')
  assert.equal(readWidget('eventCountdown', { time: '24:00' }).time, '')
  const config = readWidget('eventCountdown', { date: '2032-02-29', time: '08:25' })
  const target = eventTime(config)
  assert.equal(target.getDate(), 29)
  assert.equal(target.getHours(), 8)
  assert.deepEqual(eventTimeLeft(+target, +target - 90_061_000), [1, 1, 1, 1])
  assert.deepEqual(eventTimeLeft(+target, +target + 1000), [0, 0, 0, 0])
  assert.equal(eventTime({ date: '2030-01-01' }).getHours(), 0)
})

test('countdown styles default for old themes and the alert covers the final 72 hours', () => {
  assert.equal(readWidget('eventCountdown', {}).appearance, 'gradient')
  assert.equal(readWidget('eventCountdown', { appearance: 'ring' }).appearance, 'ring')
  assert.equal(readWidget('eventCountdown', { appearance: 'calendar' }).appearance, 'calendar')
  assert.equal(readWidget('eventCountdown', { appearance: 'unknown' }).appearance, 'gradient')
  const now = 1_000_000
  assert.equal(countdownIsSoon(now + 259_200_001, now), false)
  assert.equal(countdownIsSoon(now + 259_200_000, now), true)
  assert.equal(countdownIsSoon(now + 1, now), true)
  assert.equal(countdownIsSoon(now, now), false)
})

test('the countdown limit includes hidden widgets and applies to presets and duplicates', () => {
  const layers = ['gradient', 'ring', 'calendar', 'ring'].map((appearance, index) => ({
    id: 'event-' + index, type: 'widget', hidden: index === 0,
    props: { kind: 'eventCountdown', config: { appearance } },
  }))
  const saved = readCanvas({ layers }).layers
  assert.deepEqual(saved.map(({ props }) => props.config.appearance), ['gradient', 'ring', 'calendar'])
  assert.equal(insertWidget(saved, 'eventCountdown'), null)
  assert.equal(insertPreset(saved, 'study'), null)
  assert.deepEqual(duplicateLayers(saved, [saved[2].id], () => 'copy'), [])
})

test('weather rounds coordinates and extracts four future points without persisting provider coordinates', () => {
  const url = forecastUrl(10.82312, 106.62966)
  assert.equal(url.searchParams.get('latitude'), '10.82')
  assert.equal(url.searchParams.get('longitude'), '106.63')
  const time = Array.from({ length: 15 }, (_, index) => index * 3600)
  const forecast = readForecast({
    latitude: 10.82,
    current: { time: 1800, temperature_2m: 31.5, weather_code: 61, is_day: 1 },
    hourly: { time, temperature_2m: time.map(() => 29), weather_code: time.map(() => 3), is_day: time.map(() => 0) },
  })
  assert.equal(forecast.now.temperature, 32)
  assert.deepEqual(forecast.next.map((point) => point.time), [10800, 21600, 32400, 43200])
  assert.ok(forecast.next.every((point) => !point.day))
  assert.equal(Object.hasOwn(forecast, 'latitude'), false)
  assert.throws(() => readForecast({}), /Invalid forecast/)
})
