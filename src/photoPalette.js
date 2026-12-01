import { useEffect, useState } from 'react'
import { usePictureUrl } from './backgroundRendering.jsx'

function color(hue, saturation, lightness) {
  const a = saturation * Math.min(lightness, 1 - lightness)
  return '#' + [0, 8, 4].map((offset) => {
    const k = (offset + hue / 30) % 12
    const channel = lightness - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))
    return Math.round(255 * channel).toString(16).padStart(2, '0')
  }).join('')
}

function imageTone(pixels) {
  const buckets = Array.from({ length: 12 }, () => ({ weight: 0, hue: 0, saturation: 0 }))
  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, b] = pixels.subarray(i, i + 3)
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    const range = max - min
    const light = (max + min) / 510
    if (pixels[i + 3] < 128 || range < 20 || light < .08 || light > .93) continue
    const hue = (360 + 60 * (max === r ? (g - b) / range : max === g ? 2 + (b - r) / range : 4 + (r - g) / range)) % 360
    const saturation = range / (255 * (1 - Math.abs(2 * light - 1)))
    const weight = Math.sqrt(saturation) * (1 - Math.abs(light - .46))
    const bucket = buckets[Math.floor(hue / 30)]
    bucket.weight += weight
    bucket.hue += hue * weight
    bucket.saturation += saturation * weight
  }
  const best = buckets.reduce((a, b) => a.weight >= b.weight ? a : b)
  return best.weight ? [best.hue / best.weight, best.saturation / best.weight] : [150, .18]
}

function suggestPalettes(image) {
  const canvas = document.createElement('canvas')
  canvas.width = 48
  canvas.height = 48
  const context = canvas.getContext('2d', { willReadFrequently: true })
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  const [hue, saturation] = imageTone(context.getImageData(0, 0, canvas.width, canvas.height).data)
  const warmHue = 27 + hue % 30 / 2
  return {
    natural: { base: color(hue, Math.min(.44, saturation + .12), .19), text: color(hue, .32, .96), accent: color(hue, .62, .78) },
    warm: { base: color(warmHue, .46, .20), text: '#fff4df', accent: color(warmHue + 6, .84, .75) },
    contrast: { base: color(hue, .26, .075), text: '#ffffff', accent: color(hue, .78, .79) },
  }
}

export function usePhotoPalettes(assetId) {
  const url = usePictureUrl(assetId, true)
  const [suggestion, setSuggestion] = useState(null)
  useEffect(() => {
    if (!url) return
    let active = true
    const image = new Image()
    image.src = url
    image.decode().then(() => {
      if (active) setSuggestion({ url, palettes: suggestPalettes(image) })
    }).catch(() => {
      if (active) setSuggestion({ url, palettes: null })
    })
    return () => { active = false }
  }, [url])
  return suggestion?.url === url ? suggestion?.palettes : undefined
}

export function photoPaletteStyle(palette) {
  if (!palette?.text) return undefined
  return { '--photo-surface': palette.base, '--photo-ink': palette.text, '--photo-accent': palette.accent }
}
