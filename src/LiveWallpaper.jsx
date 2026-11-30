import { useEffect, useRef, useState } from 'react'
import { animatedWallpaperSizes } from './effects.js'
import { galleryMotionRegions } from './galleryMotionRegions.js'
import { wallpaperRegions } from './wallpaperMotionRegions.js'

const scenery = { ...wallpaperRegions, ...galleryMotionRegions }

const windMotion = {
  off: [0.72, 0.38], slow: [1, 0.8], normal: [1.25, 1], fast: [1.55, 1.28],
}

function maskRows(points, crest) {
  const top = Math.min(...points.map(([, y]) => y))
  const bottom = Math.max(...points.map(([, y]) => y))
  const edges = points.map((point, index) => [point, points[(index + 1) % points.length]])
  const rows = []
  for (let y = top; y < bottom; y++) {
    const center = y + 0.5
    const intersections = edges.flatMap(([[x1, y1], [x2, y2]]) =>
      (y1 <= center && center < y2) || (y2 <= center && center < y1)
        ? [x1 + (x2 - x1) * (center - y1) / (y2 - y1)] : [])
      .sort((a, b) => a - b)
    const fraction = (center - top) / (bottom - top)
    const vertical = Math.min(fraction / crest, (1 - fraction) / (1 - crest))
    for (let index = 0; index + 1 < intersections.length; index += 2) {
      const x = Math.ceil(intersections[index])
      const width = Math.floor(intersections[index + 1]) - x
      if (width >= 5) rows.push({
        x, y, width, fraction, taper: Math.sin(Math.PI / 2 * vertical) ** 2,
      })
    }
  }
  return rows
}

function lightTexture(image, { x, y, width, height }) {
  const texture = document.createElement('canvas')
  texture.width = width
  texture.height = height
  const buffer = texture.getContext('2d', { willReadFrequently: true })
  buffer.drawImage(image, x, y, width, height, 0, 0, width, height)
  const pixels = buffer.getImageData(0, 0, width, height)
  const { data } = pixels
  for (let row = 0; row < height; row++) {
    const dy = (row + 0.5) / height * 2 - 1
    for (let col = 0; col < width; col++) {
      const dx = (col + 0.5) / width * 2 - 1
      const falloff = Math.max(0, 1 - dx * dx - dy * dy) ** 2
      const i = (row * width + col) * 4
      const luminance = (data[i] * 0.21 + data[i + 1] * 0.72 + data[i + 2] * 0.07) / 255
      const highlight = Math.min(1, Math.max(0, (luminance - 0.09) / 0.64))
      data[i + 3] = Math.round(255 * falloff * highlight)
    }
  }
  buffer.putImageData(pixels, 0, 0)
  return texture
}

function createMotionLayer(image, points, { amount, phase, kind, anchor = 'top', lift = 0, windOnly = kind === 'cloth', leafColor }) {
  const x = Math.min(...points.map(([x]) => x))
  const y = Math.min(...points.map(([, y]) => y))
  const width = Math.max(...points.map(([x]) => x)) - x
  const height = Math.max(...points.map(([, y]) => y)) - y
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const buffer = canvas.getContext('2d')
  const mask = canvas.cloneNode()
  const matte = mask.getContext('2d')
  const outline = new Path2D()
  points.forEach(([px, py], index) => {
    if (index === 0) outline.moveTo(px - x, py - y)
    else outline.lineTo(px - x, py - y)
  })
  outline.closePath()
  // Feather inward so no frame can paint outside the traced region.
  const feather = kind === 'sky' ? 20 : kind === 'cloth' ? Math.min(3, Math.min(width, height) / 8) : 7
  matte.filter = `blur(${feather}px)`
  matte.fill(outline)
  matte.globalCompositeOperation = 'destination-out'
  matte.lineWidth = feather * 1.8
  matte.filter = `blur(${feather * 0.45}px)`
  matte.stroke(outline)
  matte.filter = 'none'
  matte.globalCompositeOperation = 'destination-in'
  buffer.fill(outline)
  matte.drawImage(canvas, 0, 0)

  if (leafColor) {
    buffer.clearRect(0, 0, width, height)
    buffer.drawImage(image, x, y, width, height, 0, 0, width, height)
    const colors = buffer.getImageData(0, 0, width, height).data
    const edge = matte.getImageData(0, 0, width, height)
    for (let i = 0; i < colors.length; i += 4) {
      const green = colors[i + 1]
      const foliage = Math.min(1, Math.max(0, (green - colors[i] * 0.90 - 2) / 20))
        * Math.min(1, Math.max(0, (green - colors[i + 2] - 2) / 14))
      edge.data[i + 3] = Math.round(edge.data[i + 3] * foliage)
    }
    matte.putImageData(edge, 0, 0)
  }

  let cloud
  if (kind === 'sky') {
    cloud = canvas.cloneNode()
    const texture = cloud.getContext('2d')
    texture.drawImage(image, x, y, width, height, 0, 0, width, height)
    texture.globalCompositeOperation = 'destination-in'
    texture.drawImage(mask, 0, 0)
  }
  return { x, y, width, height, canvas, buffer, mask, cloud, amount, phase, kind, anchor, lift, windOnly }
}

function paintMotionLayer(context, image, layer, time, strength, windy) {
  const { x, y, width, height, buffer, canvas, mask, cloud, amount, phase, kind, anchor, lift, windOnly } = layer
  if (windOnly && !windy) return
  buffer.clearRect(0, 0, width, height)
  if (cloud) {
    // Two copies travel in the same direction. Dissolve between them as the
    // outgoing copy completes its pass, leaving the land and horizon untouched.
    const travel = amount * 3
    const progress = (time * (0.08 + amount * 0.001) + phase * 0.13) % 1
    const blend = Math.max(0, (progress - 0.75) * 4)
    buffer.globalAlpha = 1 - blend
    buffer.drawImage(cloud, travel * progress, 0)
    if (blend > 0) {
      buffer.globalAlpha = blend
      buffer.drawImage(cloud, travel * (progress - 1), 0)
    }
    buffer.globalAlpha = 1
  } else {
    // Translate each band at its original size, with the stem or seam held in
    // place. The gradual offsets bend tips without compressing the surroundings.
    for (let row = 0; row < height; row += 2) {
      const fraction = row / height
      const fromAnchor = anchor === 'bottom' ? 1 - fraction : fraction
      const exposure = kind === 'cloth' ? Math.sin(Math.PI * fraction) ** 2 : fromAnchor ** 1.5
      const gust = Math.sin(time * 2.5 + phase - fromAnchor * 1.6)
      const flutter = Math.sin(time * 5.1 + phase * 2 - fromAnchor * 2.4)
      const offset = amount * strength * exposure * (0.54 + 0.40 * gust + 0.16 * flutter)
      const band = Math.min(2, height - row)
      const sourceX = Math.max(0, x - offset)
      const span = Math.min(width, image.naturalWidth - sourceX)
      const rise = lift * strength * exposure * (gust * 0.7 + flutter * 0.3)
      const sourceY = Math.max(0, Math.min(image.naturalHeight - band, y + row - rise))
      buffer.drawImage(image, sourceX, sourceY, span, band, Math.max(0, offset - x), row, span, band)
    }
  }
  buffer.globalCompositeOperation = 'destination-in'
  buffer.drawImage(mask, 0, 0)
  buffer.globalCompositeOperation = 'source-over'
  context.drawImage(canvas, x, y)
}

function prepareScenery(id, image) {
  const patches = []
  const lights = []
  const bubbles = []
  const motion = []
  for (const region of scenery[id]) {
    const { points, relative, crest, amount, phase, kind, water } = region
    const mask = relative ? points.map(([x, y]) => [
      Math.round(x * image.naturalWidth / 100), Math.round(y * image.naturalHeight / 100),
    ]) : points
    if (kind === 'light' || kind === 'bubbles') {
      const [[x, y], [right], [, bottom]] = mask
      const box = { x, y, width: right - x, height: bottom - y }
      if (kind === 'light') lights.push({ ...box, texture: lightTexture(image, box), amount, phase })
      else bubbles.push({ ...box, amount, phase })
    } else if (kind === 'sky' || kind === 'foliage' || kind === 'reeds' || kind === 'cloth') {
      motion.push(createMotionLayer(image, mask, region))
    } else {
      const rows = maskRows(mask, crest)
      const height = rows.length ? rows.at(-1).y - rows[0].y + 1 : 0
      patches.push({ rows, height, amount, phase, kind: water ? 'water' : kind })
    }
  }
  return { patches, motion, lights, bubbles, restoreAreas: [...lights, ...bubbles, ...motion] }
}

function paintPatch(context, image, { rows, height, amount, phase, kind }, time, strength) {
  const water = kind === 'water'
  const waveHeight = Math.min(8, height * 0.032) * (0.76 + 0.24 * strength)
  for (const { x, y, width, fraction, taper } of rows) {
    const edge = width * 0.32
    const middle = width - 2 * edge
    const displacement = water
      ? (0.79 + 0.31 * strength) * amount * taper * (
        0.72 * Math.sin(fraction * 15 - time * 2.5 + phase) + 0.28 * Math.sin(fraction * 38 - time * 3.6))
      : amount * strength * taper * (0.28 + 0.36 * (1 - Math.cos(time * 2.6 + phase - fraction * 0.7))
        + 0.16 * Math.sin(time * 5.4 + phase - fraction * 2.8))
    const sway = edge * 0.7 * Math.tanh(displacement / edge)
    // Keep vertical sampling smooth even in shallow, narrow bands of open water.
    const rise = water ? waveHeight * taper * Math.sin(fraction * 7.5 - time * 2.5 + phase) : 0
    const sourceY = Math.min(image.naturalHeight - 1, Math.max(0, y + rise))
    context.drawImage(image, x, sourceY, edge, 1, x, y, edge + sway, 1)
    context.drawImage(image, x + edge, sourceY, middle, 1, x + edge + sway, y, middle, 1)
    context.drawImage(image, x + width - edge, sourceY, edge, 1, x + width - edge + sway, y, edge - sway, 1)
  }
}

function paintBubbles(context, { x, y, width, height, amount, phase }, time) {
  context.save()
  for (let i = 0; i < amount; i++) {
    const progress = (time * (0.19 + i % 4 * 0.035) + i / amount + phase) % 1
    const radius = 2.1 + (i * 13 % 7) * 0.78
    const cx = x + width * (0.15 + (i * 37 % 100) / 140) + Math.sin(time * 2.3 + i * 1.7) * 7
    const cy = y + height - 9 - progress * (height - 18)
    context.globalAlpha = 0.62 * Math.min(1, progress * 7, (1 - progress) * 7)
    context.fillStyle = '#74cde927'
    context.strokeStyle = '#bdedfbcc'
    context.lineWidth = 1.25
    context.beginPath()
    context.ellipse(cx, cy, radius, radius * 1.19, -0.22, 0, Math.PI * 2)
    context.fill()
    context.stroke()
    context.fillStyle = '#e9ffff'
    context.beginPath()
    context.ellipse(cx - radius * 0.4, cy - radius * 0.55, radius * 0.23, radius * 0.17, -0.35, 0, Math.PI * 2)
    context.fill()
  }
  context.restore()
}

function paintScene({ image, context, patches, motion, lights, bubbles, restoreAreas }, time, strength, windy) {
  for (const { x, y, width, height } of restoreAreas) {
    context.drawImage(image, x, y, width, height, x, y, width, height)
  }
  for (const patch of patches) paintPatch(context, image, patch, time, strength)
  for (const layer of motion) paintMotionLayer(context, image, layer, time, strength, windy)
  if (lights.length) {
    context.save()
    context.globalCompositeOperation = 'screen'
    for (const { texture, x, y, amount, phase } of lights) {
      context.globalAlpha = amount * (0.14 + 0.86 * (1 + Math.sin(time * 2.1 + phase)) / 2)
      context.drawImage(texture, x, y)
    }
    context.restore()
  }
  for (const group of bubbles) paintBubbles(context, group, time)
}

export function LiveWallpaper({ id, image, style, windSpeed, paused, onReady }) {
  const canvas = useRef(null)
  const elapsed = useRef(0)
  const [source, setSource] = useState(null)

  useEffect(() => {
    const [width, height] = animatedWallpaperSizes[id] ?? [image.naturalWidth, image.naturalHeight]
    if (!scenery[id] || image.naturalWidth !== width || image.naturalHeight !== height) return
    const context = canvas.current.getContext('2d', { alpha: false })
    if (!context) return
    canvas.current.width = image.naturalWidth
    canvas.current.height = image.naturalHeight
    context.drawImage(image, 0, 0)
    setSource({ image, context, ...prepareScenery(id, image) })
    onReady(true)
    return () => onReady(false)
  }, [id, image, onReady])

  useEffect(() => {
    if (!source || paused) return
    const [pace, strength] = windMotion[windSpeed ?? 'off']
    let frame
    let previous
    function draw(now) {
      if (previous === undefined || now - previous >= 33) {
        if (previous !== undefined) elapsed.current += Math.min(now - previous, 80) * pace / 1000
        previous = now
        paintScene(source, elapsed.current, strength, Boolean(windSpeed && windSpeed !== 'off'))
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [id, source, paused, windSpeed])

  return <canvas ref={canvas} className="scene-picture scene-live-wallpaper"
    style={{ ...style, visibility: source ? undefined : 'hidden' }} />
}
