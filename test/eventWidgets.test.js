import assert from 'node:assert/strict'
import test from 'node:test'
import { countdownIsSoon, eventTime, eventTimeLeft, readWidget } from '../src/widgetModel.js'
import { duplicateLayers, readCanvas } from '../src/canvasModel.js'
import { insertPreset, insertWidget } from '../src/widgetLayouts.js'
import { forecastUrl, readCurrentWeather, readLocalWeather, weatherCities } from '../src/weather.js'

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

test('weather only requests current data and batches the six cities with aligned coordinates', () => {
  const url = forecastUrl([{ latitude: 10.82312, longitude: 106.62966 }])
  assert.equal(url.searchParams.get('latitude'), '10.82')
  assert.equal(url.searchParams.get('longitude'), '106.63')
  assert.equal(url.searchParams.has('hourly'), false)
  assert.equal(url.searchParams.has('forecast_hours'), false)
  const batch = forecastUrl(Object.values(weatherCities))
  assert.deepEqual(batch.searchParams.get('latitude').split(','), ['10.82', '35.68', '1.29', '48.86', '51.51', '40.71'])
  assert.deepEqual(batch.searchParams.get('longitude').split(','), ['106.63', '139.69', '103.85', '2.35', '-0.13', '-74.01'])
  assert.deepEqual(readCurrentWeather({
    latitude: 10.82,
    current: { time: 1800, temperature_2m: 31.5, weather_code: 61, is_day: 0 },
  }), { temperature: 32, code: 61, day: false })
  assert.equal(readCurrentWeather(null), null)
  assert.equal(readCurrentWeather({ current: { weather_code: 1 } }), null)
})

test('existing geolocation settings keep the current weather and discard the hourly data', () => {
  const now = { temperature: 32, code: 61, day: true }
  const enabled = { enabled: true, forecast: { now, next: [{ temperature: 28 }] }, error: null, nextTry: 99 }
  assert.deepEqual(readLocalWeather(enabled), { location: 'local', current: now, error: null, nextTry: 99 })
  assert.deepEqual(readLocalWeather({ ...enabled, enabled: undefined, location: 'local' }), readLocalWeather(enabled))
  assert.equal(readLocalWeather({ enabled: false }), null)
  assert.equal(readLocalWeather({ location: 'paris', forecast: { now } }), null)
})
