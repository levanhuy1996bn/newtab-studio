import assert from 'node:assert/strict'
import test from 'node:test'
import { duplicateLayers, readCanvas } from '../src/canvasModel.js'
import { insertWidget } from '../src/widgetLayouts.js'
import { readWidget } from '../src/widgetModel.js'
import { youtubeVideoId } from '../src/youtube.js'

const videoId = 'aqz-KE-bpKQ'

test('accepts YouTube video links and rejects other URLs and malformed IDs', () => {
  for (const url of [
    'https://youtu.be/' + videoId + '?si=test',
    'https://www.youtube.com/watch?v=' + videoId + '&list=example',
    'https://m.youtube.com/shorts/' + videoId,
    'https://youtube.com/live/' + videoId,
    'https://www.youtube.com/embed/' + videoId,
  ]) assert.equal(youtubeVideoId(url), videoId)
  for (const url of [
    'https://www.youtube.com.example.org/watch?v=' + videoId,
    'https://www.youtube.com@evil.example/watch?v=' + videoId,
    'http://youtu.be/' + videoId,
    'https://youtu.be/' + videoId + '/extra',
    'https://www.youtube.com/playlist?list=' + videoId,
  ]) assert.equal(youtubeVideoId(url), '')
  assert.equal(readWidget('youtube', { videoId: 'https://youtu.be/' + videoId }).videoId, '')
})

test('a saved YouTube widget keeps its video and prevents adding a second hidden or visible widget', () => {
  const video = { id: 'video', type: 'widget', hidden: true, props: { kind: 'youtube', config: { videoId } } }
  const canvas = readCanvas({ layers: [video, { ...video, id: 'duplicate', hidden: false }] })
  assert.deepEqual(canvas.layers.map(({ id, props }) => [id, props.config.videoId]), [['video', videoId]])
  assert.equal(insertWidget(canvas.layers, 'youtube'), null)
  assert.deepEqual(duplicateLayers(canvas.layers, ['video'], () => 'copy'), [])
})
