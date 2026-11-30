import { useId } from 'react'

const windTrails = [
  { top: '40%', width: '23cqw', lift: '-8cqh', shape: 'M0 32C45 35 76 8 131 10c30 1 48 5 69 3-31 12-57 2-80 5C72 19 41 45 0 32Z' },
  { top: '59%', width: '19cqw', lift: '4cqh', shape: 'M0 12C39 16 59 8 98 13c41 6 59 20 102 9-32 18-68 4-106-2C60 14 34 23 0 12Z' },
  { top: '31%', width: '18cqw', lift: '-4cqh', shape: 'M0 33c40 0 65-16 109-14 34 2 58-2 91-16-29 22-63 23-95 23C59 24 34 40 0 33Z' },
  { top: '70%', width: '25cqw', lift: '6cqh', shape: 'M0 23C37 7 70 13 107 22c42 10 67 11 93 4-29 14-65 12-96 3C60 17 36 15 0 23Z' },
]

export default function WindTrails({ wind, precipitation, paused }) {
  const id = useId()
  return <div className="scene-effects" data-effect="wind-trails" data-effect-paused={paused || undefined}
    aria-hidden="true" style={{
      '--effect-duration': wind.duration + 's',
      '--wind-trail-opacity': wind.opacity * (precipitation ? 0.45 : 1),
    }}>
    {wind.offsets.map((offset, index) => {
      const { top, width, lift, shape } = windTrails[index]
      const gradient = id + '-' + index
      return <svg key={top} viewBox="0 0 200 46" style={{
        top, '--wind-trail-width': width, '--wind-trail-lift': lift,
        animationDelay: (-offset * wind.duration) + 's',
      }}>
        <defs>
          <linearGradient id={gradient}>
            <stop offset="0%" stopColor="#c7dfe1" stopOpacity="0" />
            <stop offset="55%" stopColor="#dbe8e6" stopOpacity=".71" />
            <stop offset="84%" stopColor="#eff5ef" stopOpacity=".9" />
            <stop offset="100%" stopColor="#eff5ef" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={shape} fill={`url(#${gradient})`} />
      </svg>
    })}
  </div>
}
