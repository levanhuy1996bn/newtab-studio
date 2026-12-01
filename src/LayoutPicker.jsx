import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Image, LayoutTemplate } from 'lucide-react'
import { canvasSize } from './canvasModel.js'
import { t } from './i18n.js'
import { starterCanvas, starterLayouts } from './widgetLayouts.js'

const previews = Object.fromEntries(Object.keys(starterLayouts).map((id) => [id, starterCanvas(id).layers]))

export function LayoutPicker({ value, onChange, language, disabled, showCurrent, personalLayouts, children }) {
  const [personal, setPersonal] = useState(false)
  const starterOptions = showCurrent ? ['current', ...Object.keys(previews)] : Object.keys(previews)
  const options = personal ? personalLayouts : starterOptions.map((id) => ({
    id, name: t('starter_' + id, language), canvas: { layers: previews[id] },
  }))
  const track = useRef(null)
  const id = useId()
  const [edges, setEdges] = useState({ left: false, right: true })
  useEffect(() => {
    const element = track.current
    function updateEdges() {
      const left = element.scrollLeft > 2
      const right = element.scrollWidth - element.clientWidth - element.scrollLeft > 2
      setEdges((current) => current.left === left && current.right === right ? current : { left, right })
    }
    updateEdges()
    const observer = new ResizeObserver(updateEdges)
    observer.observe(element)
    element.addEventListener('scroll', updateEdges, { passive: true })
    return () => {
      observer.disconnect()
      element.removeEventListener('scroll', updateEdges)
    }
  }, [options.length, personal])

  function scroll(direction) {
    const element = track.current
    const tile = element.querySelector('.starter-option')
    if (!tile) return
    const tileWidth = tile.offsetWidth + Number.parseFloat(getComputedStyle(element).columnGap)
    const step = Math.max(1, Math.floor(element.clientWidth / tileWidth) - 1) * tileWidth
    element.scrollBy({ left: direction * step, behavior: 'auto' })
  }

  function changeCollection(next) {
    if (next === personal) return
    track.current.scrollLeft = 0
    setPersonal(next)
  }

  return <div className="starter-picker">
    <fieldset disabled={disabled}>
      <legend className={personalLayouts ? 'sr-only' : undefined}>{t('starterLayouts', language)}</legend>
      {personalLayouts && <div className="layout-collections" role="group" aria-label={t('layoutCollections', language)}>
        <button type="button" aria-pressed={!personal} onClick={() => changeCollection(false)}>{t('starterLayouts', language)}</button>
        <button type="button" aria-pressed={personal} onClick={() => changeCollection(true)}>{t('personalLayouts', language)}</button>
      </div>}
      {personal && !options.length && <p className="personal-layout-empty">{t('personalLayoutEmpty', language)}</p>}
      <div className="starter-rail" hidden={!options.length}>
        <button type="button" className="starter-scroll" aria-controls={id} aria-label={t('starterScrollBack', language)}
          disabled={!edges.left} onClick={() => scroll(-1)}><ChevronLeft size={18} aria-hidden="true" /></button>
        <div className="starter-options" id={id} ref={track}>
        {options.map(({ id, name, canvas }) => <button key={id} type="button" aria-pressed={value === id}
          className="starter-option" onClick={() => onChange(id)}>
          <span className="starter-thumbnail" aria-hidden="true">
            {id === 'current' && <LayoutTemplate size={18} />}
            {id === 'wallpaper' && <Image size={20} />}
            {canvas.layers?.map(({ id: layerId, x, y, width, height, props: { kind } }) => (
              <i key={layerId} data-kind={kind} style={{
                left: x / canvasSize.width * 100 + '%', top: y / canvasSize.height * 100 + '%',
                width: width / canvasSize.width * 100 + '%', height: height / canvasSize.height * 100 + '%',
              }} />
            ))}
            {value === id && <Check className="starter-check" size={13} />}
          </span>
          <span>{name}</span>
        </button>)}
        </div>
        <button type="button" className="starter-scroll" aria-controls={id} aria-label={t('starterScrollForward', language)}
          disabled={!edges.right} onClick={() => scroll(1)}><ChevronRight size={18} aria-hidden="true" /></button>
      </div>
    </fieldset>
    {children}
  </div>
}
