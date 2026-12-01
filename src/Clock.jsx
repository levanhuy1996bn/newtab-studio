import { useEffect, useState } from 'react'

export function Clock({ language, config, label, color, edit }) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const locale = language === 'vi' ? 'vi-VN' : 'en-US'
  const time = new Intl.DateTimeFormat(locale, {
    hour: '2-digit', minute: '2-digit', ...(config?.seconds && { second: '2-digit' }),
    hourCycle: config?.hourCycle === '12' ? 'h12' : 'h23',
  }).format(now)
  const date = new Intl.DateTimeFormat(locale, {
    weekday: 'long', month: 'long', day: 'numeric',
  }).format(now)

  return (
    <div className="scene-clock" role={label ? 'group' : undefined} aria-label={label} style={color ? { color } : undefined}
      data-editable-clock={edit ? '' : undefined} data-clock-selected={edit?.selected ? '' : undefined}
      onPointerDown={edit?.onPointerDown}
      data-clock-seconds={config?.seconds || undefined} data-clock-12-hour={config?.hourCycle === '12' || undefined}>
      <time className="clock-time" dateTime={now.toISOString()}>{time}</time>
      <div className="clock-date">{date}</div>
    </div>
  )
}
