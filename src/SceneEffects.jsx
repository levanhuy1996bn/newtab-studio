import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { hasEffects } from './effects.js'

const WindTrails = lazy(() => import('./WindTrails.jsx'))

const reducedMotion = '(prefers-reduced-motion: reduce)'

export function useMotionPreference(performanceMode) {
  const [reduced, setReduced] = useState(() => window.matchMedia(reducedMotion).matches)
  const [hidden, setHidden] = useState(() => document.hidden)
  useEffect(() => {
    const media = window.matchMedia(reducedMotion)
    const updateMotion = () => setReduced(media.matches)
    const updateVisibility = () => setHidden(document.hidden)
    media.addEventListener('change', updateMotion)
    document.addEventListener('visibilitychange', updateVisibility)
    updateMotion()
    updateVisibility()
    return () => {
      media.removeEventListener('change', updateMotion)
      document.removeEventListener('visibilitychange', updateVisibility)
    }
  }, [])
  return { disabled: performanceMode || reduced, paused: hidden }
}

const speedFactors = { slow: 1.5, normal: 1, fast: 0.62 }
const strengths = { subtle: 0.35, normal: 0.65, strong: 0.95 }
const counts = { subtle: 8, normal: 16, strong: 24 }
const windMotion = {
  slow: { drift: '12cqh', angle: '-6deg', duration: 10, count: 6, opacity: 0.28, offsets: [0.16, 0.63] },
  normal: { drift: '30cqh', angle: '-15deg', duration: 7, count: 9, opacity: 0.43, offsets: [0.16, 0.31, 0.66] },
  fast: { drift: '54cqh', angle: '-25deg', duration: 4.5, count: 12, opacity: 0.59, offsets: [0.18, 0.25, 0.32, 0.72] },
}
export function motionAttributes(effects, motion) {
  if (!effects || motion.disabled || !hasEffects(effects)) return {}
  const loop = effects.finish === 'loop'
  return {
    'data-text-motion': effects.text,
    'data-widget-motion': effects.widget,
    'data-motion-loop': loop || undefined,
    'data-motion-paused': motion.paused || undefined,
    style: {
      '--motion-cycle': loop ? 'infinite' : '1',
      '--motion-duration': ((loop ? 4.2 : 0.85) * speedFactors[effects.speed]) + 's',
      '--motion-depth': strengths[effects.strength],
    },
  }
}

const particleStyles = Array.from({ length: 24 }, (_, index) => ({
  '--particle-x': ((index * 37 + 7) % 100) + '%',
  '--particle-y': ((index * 53 + 11) % 100) + '%',
  '--particle-size': (3 + index * 11 % 7) + 'px',
  '--particle-drift': ((index * 127 % 300) - 150) + 'px',
  '--particle-delay': (-index * 0.73) + 's',
}))

function Parallax({ strength, speed, paused }) {
  const marker = useRef(null)
  useEffect(() => {
    const scene = marker.current.parentElement
    let frame = 0
    function reset() {
      cancelAnimationFrame(frame)
      scene.style.removeProperty('--parallax-x')
      scene.style.removeProperty('--parallax-y')
    }
    if (paused) {
      reset()
      return
    }
    function move(event) {
      if (event.pointerType === 'touch') return
      const distance = strength * Math.min(20, Math.min(window.innerWidth, window.innerHeight) * 0.033)
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        scene.style.setProperty('--parallax-x', (event.clientX / window.innerWidth * 2 - 1) * distance + 'px')
        scene.style.setProperty('--parallax-y', (event.clientY / window.innerHeight * 2 - 1) * distance + 'px')
      })
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('blur', reset)
    scene.style.setProperty('--parallax-duration', speed * 0.25 + 's')
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('blur', reset)
      reset()
      scene.style.removeProperty('--parallax-duration')
    }
  }, [paused, strength, speed])
  return <span ref={marker} hidden />
}

export function SceneEffects({ effects, paused, windDecoration = true }) {
  const strength = strengths[effects.strength]
  const speed = speedFactors[effects.speed]
  const type = effects.backdrop
  const wind = windMotion[effects.windSpeed]
  const precipitation = type === 'rain' || type === 'snow'
  return <>
    {type === 'parallax' && <Parallax strength={strength} speed={speed} paused={paused} />}
    {type !== 'none' && type !== 'parallax' && <ParticleEffect type={type} count={counts[effects.strength]} paused={paused}
      style={{
        '--effect-duration': speed * (type === 'rain' ? 1.45 : 12) + 's',
        '--effect-strength': strength,
        ...(wind && precipitation && { '--wind-drift': wind.drift, '--rain-angle': wind.angle }),
      }} />}
    {windDecoration && wind && !precipitation && <ParticleEffect type="wind" count={wind.count} paused={paused}
      style={{ '--effect-duration': wind.duration + 's' }} />}
    {windDecoration && wind && <Suspense fallback={null}><WindTrails {...{ wind, precipitation, paused }} /></Suspense>}
  </>
}

function ParticleEffect({ type, count, paused, style }) {
  return <div className="scene-effects" data-effect={type} data-effect-paused={paused || undefined} aria-hidden="true" style={style}>
    {type !== 'color' && particleStyles.slice(0, count).map((particle, index) => <i key={index} style={particle} />)}
  </div>
}
