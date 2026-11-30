import { useEffect, useRef } from 'react'
import { animatedWallpaperSizes } from './effects.js'
import { paintWallpaperRain, prepareWallpaperRain } from './wallpaperRain.js'

export default function WallpaperRain({ id, image, style, paused }) {
  const canvas = useRef(null)
  const time = useRef(0)
  const [width, height] = animatedWallpaperSizes[id]
  const exactArtwork = image.naturalWidth === width && image.naturalHeight === height

  useEffect(() => {
    if (!exactArtwork || paused) return
    const context = canvas.current.getContext('2d')
    if (!context) return
    const rain = prepareWallpaperRain(id)
    let frame
    let previous
    function draw(now) {
      if (previous === undefined || now - previous >= 30) {
        if (previous !== undefined) time.current += Math.min(now - previous, 80) / 1000
        previous = now
        paintWallpaperRain(context, rain, time.current)
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [exactArtwork, id, paused])

  return exactArtwork && <canvas ref={canvas} width={image.naturalWidth} height={image.naturalHeight}
    className="scene-picture scene-wallpaper-rain" style={style} />
}
