import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { layerText, localDay, textFonts } from './typography.js'

function useQuoteDay() {
  const [day, setDay] = useState(() => localDay(new Date()))

  useEffect(() => {
    let timer
    function schedule() {
      window.clearTimeout(timer)
      if (document.hidden) return
      const now = new Date()
      const tomorrow = new Date(now)
      tomorrow.setHours(24, 0, 0, 0)
      setDay(localDay(now))
      // Recheck periodically in case the local clock or timezone changes.
      timer = window.setTimeout(schedule, Math.min(tomorrow - now + 40, 60_000))
    }
    schedule()
    document.addEventListener('visibilitychange', schedule)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [])

  return day
}

const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

function TextLayer({ layer, text, editor }) {
  const { font, size, weight, color, alignment, lineHeight, spacing, rotation, opacity, shadow } = layer
  const elementRef = useRef(null)
  const pointer = useRef(null)
  const [offset, setOffset] = useState(null)
  const radians = Math.abs(rotation) * Math.PI / 180
  const sin = Math.sin(radians)

  useLayoutEffect(() => {
    if (!rotation) return
    const element = elementRef.current
    const scene = element.closest('.scene')

    function fitRotation() {
      const rotatedWidth = element.offsetWidth * Math.cos(radians) + element.offsetHeight * sin
      const availableWidth = Math.max(1, scene.clientWidth - 12)
      element.style.setProperty('--text-fit', String(Math.min(1, availableWidth / Math.max(1, rotatedWidth))))
    }

    const observer = new ResizeObserver(fitRotation)
    observer.observe(element)
    observer.observe(scene)
    fitRotation()
    return () => {
      observer.disconnect()
      element.style.removeProperty('--text-fit')
    }
  }, [rotation, radians, sin])

  function moveTo(rect, x, y) {
    const clamp = (value) => Math.min(100, Math.max(0, value))
    editor.move(layer.id, { x: clamp((x - rect.left) / rect.width * 100), y: clamp((y - rect.top) / rect.height * 100) })
  }

  function begin(event) {
    if (event.button !== 0 || pointer.current) return
    const element = event.currentTarget
    const rect = element.closest('.scene').getBoundingClientRect()
    const target = element.getBoundingClientRect()
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, rect,
      centerX: target.left + target.width / 2, centerY: target.top + target.height / 2 }
    element.focus({ preventScroll: true })
    element.setPointerCapture(event.pointerId)
    editor.select(layer.id)
  }

  function track(event) {
    const start = pointer.current
    if (start?.id !== event.pointerId) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.hypot(dx, dy) >= 3 || offset) setOffset({ dx, dy })
  }

  function finish(event, commit) {
    const start = pointer.current
    if (start?.id !== event.pointerId) return
    pointer.current = null
    setOffset(null)
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (commit && Math.hypot(dx, dy) >= 3) moveTo(start.rect, start.centerX + dx, start.centerY + dy)
  }

  const position = layer.position
  const editHandlers = editor && {
    tabIndex: 0,
    onFocus: () => editor.select(layer.id),
    onPointerDown: begin,
    onPointerMove: track,
    onPointerUp: (event) => finish(event, true),
    onPointerCancel: (event) => finish(event, false),
    onLostPointerCapture: (event) => finish(event, false),
    onKeyDown(event) {
      if (event.key === 'Escape' && pointer.current) {
        const id = pointer.current.id
        pointer.current = null
        setOffset(null)
        event.preventDefault()
        if (event.currentTarget.hasPointerCapture(id)) event.currentTarget.releasePointerCapture(id)
        return
      }
      if (!Object.hasOwn(arrows, event.key)) return
      event.preventDefault()
      const [x, y] = arrows[event.key]
      const step = event.shiftKey ? 16 : 4
      const target = event.currentTarget.getBoundingClientRect()
      moveTo(event.currentTarget.closest('.scene').getBoundingClientRect(),
        target.left + target.width / 2 + x * step, target.top + target.height / 2 + y * step)
    },
  }
  return (
    <p ref={elementRef} className="scene-text-layer" data-text-id={layer.id} data-text-mode={layer.mode}
      data-positioned={position ? '' : undefined} data-text-editable={editor ? '' : undefined}
      data-text-selected={editor?.selected === layer.id ? '' : undefined} {...editHandlers} style={{
      fontFamily: textFonts[font].stack,
      fontSize: `clamp(12px, ${size / 6.6}cqw, ${size}px)`,
      fontWeight: weight,
      color,
      textAlign: alignment,
      lineHeight: lineHeight / 100,
      letterSpacing: spacing + 'px',
      rotate: rotation + 'deg',
      marginBlock: position ? undefined : `min(${44 * sin}cqw, ${425 * sin}px)`,
      ...(position && { left: position.x + '%', top: position.y + '%' }),
      ...(offset && { translate: position ? `calc(-50% + ${offset.dx}px) calc(-50% + ${offset.dy}px)`
        : `${offset.dx}px ${offset.dy}px` }),
      opacity: opacity / 100,
      '--text-opacity': opacity / 100,
      textShadow: shadow ? '0 2px 8px #101916e6' : 'none',
    }}>{text}</p>
  )
}

function TextStack({ layers, language, day, children, editor }) {
  const render = (layer) => <TextLayer key={layer.id} layer={layer} text={layerText(layer, language, day)} editor={editor} />
  const stacked = layers.filter((layer) => !layer.position)
  return <>
    {stacked.length ? <div className="scene-text-stack">
      {stacked.filter((layer) => layer.placement === 'above').map(render)}
      {children}
      {stacked.filter((layer) => layer.placement === 'below').map(render)}
    </div> : children}
    {layers.filter((layer) => layer.position).map(render)}
  </>
}

function DailyTextStack(props) {
  const day = useQuoteDay()
  return <TextStack {...props} day={day} />
}

export function SceneText({ layers, language, children, editor }) {
  const visible = layers?.filter((layer) => layer.mode === 'daily' || layer.text.trim())
  if (!visible?.length) return children
  const Stack = visible.some((layer) => layer.mode === 'daily') ? DailyTextStack : TextStack
  return <Stack layers={visible} language={language} editor={editor}>{children}</Stack>
}
