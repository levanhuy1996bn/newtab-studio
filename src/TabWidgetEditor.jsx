import { useEffect, useRef, useState } from 'react'
import { ChevronDown, LayoutTemplate, Plus, X } from 'lucide-react'
import { canvasLimit, countWidgetLayers, makeLayer, readCanvas, widgetAtLimit } from './canvasModel.js'
import { moveLayers, resizeLayers } from './canvasGeometry.js'
import { t } from './i18n.js'
import { savePersonalLayout, StudioError } from './studioRepository.js'
import { useCanvasGesture } from './useCanvasGesture.js'
import { insertWidget } from './widgetLayouts.js'
import { countdownLimit, widgetKinds, widgetLimits } from './widgetModel.js'
import { AnalogOptions } from './AnalogClock.jsx'
import { CountdownFields, countdownTitle } from './Countdown.jsx'
import { YouTubeField } from './YouTube.jsx'

const directions = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }
const quickConfig = { analog: ['face', 'markings', 'seconds'], eventCountdown: ['title', 'date', 'time', 'appearance'], youtube: ['videoId'] }

function SaveLayoutDialog({ dialog, canvas, language, onSaved }) {
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (saving) return
    if (!name.trim()) {
      setError('phaseNameRequired')
      event.currentTarget.elements.namedItem('layoutName').focus()
      return
    }
    setSaving(true)
    setError('')
    try {
      await savePersonalLayout(name, canvas)
      onSaved()
      dialog.current.close()
    } catch (problem) {
      setError(problem instanceof StudioError ? problem.code : 'saveError')
    } finally {
      setSaving(false)
    }
  }

  return <dialog ref={dialog} className="personal-layout-dialog" aria-labelledby="personal-layout-title"
    onKeyDown={(event) => { if (event.key === 'Escape') event.stopPropagation() }}
    onCancel={(event) => { if (saving) event.preventDefault() }}
    onClose={() => { setName(''); setError('') }}>
    <form onSubmit={submit} noValidate>
      <h2 id="personal-layout-title">{t('personalLayoutSave', language)}</h2>
      <label className="text-field">
        <span>{t('personalLayoutName', language)}</span>
        <input className="photo-theme-name" name="layoutName" autoFocus required maxLength={60} value={name}
          aria-invalid={error === 'phaseNameRequired' || undefined} aria-describedby={error ? 'personal-layout-error' : undefined}
          placeholder={t('personalLayoutPlaceholder', language)} disabled={saving} onChange={(event) => {
            setName(event.target.value)
            if (error === 'phaseNameRequired') setError('')
          }} />
      </label>
      {error && <p id="personal-layout-error" className="error-message" role="alert">{t(error, language)}</p>}
      <div className="personal-layout-actions">
        <button type="button" className="secondary-button" disabled={saving} onClick={() => dialog.current.close()}>{t('cancel', language)}</button>
        <button type="submit" className="primary-button" disabled={saving}>{t(saving ? 'working' : 'widgetSaveTab', language)}</button>
      </div>
    </form>
  </dialog>
}

function applyWidgetDraft(saved, original, draft, layoutChanged) {
  const before = new Map(original.layers.map((layer) => [layer.id, layer]))
  const after = new Map(draft.map((layer) => [layer.id, layer]))
  const additions = draft.filter((layer) => !before.has(layer.id))
  if (saved.layers.length + additions.length > canvasLimit) throw new StudioError('widgetNoSpace')
  for (const [kind, limit] of Object.entries(widgetLimits)) {
    if (countWidgetLayers(saved.layers, kind) + countWidgetLayers(additions, kind) > limit) throw new StudioError(kind + 'Limit')
  }
  const layers = saved.layers.map((layer) => {
    const previous = before.get(layer.id)
    const next = after.get(layer.id)
    if (!previous || !next || previous === next || layer.type !== 'widget') return layer
    const changes = {}
    if (previous.hidden !== next.hidden) changes.hidden = next.hidden
    if (!layer.locked) {
      for (const key of ['x', 'y', 'width', 'height']) {
        if (previous[key] !== next[key]) changes[key] = next[key]
      }
    }
    if (previous.props.surfaceOpacity !== next.props.surfaceOpacity) {
      changes.props = { ...layer.props, surfaceOpacity: next.props.surfaceOpacity }
    }
    const configKeys = quickConfig[layer.props.kind]
    if (configKeys && next.props.config !== previous.props.config) {
      const config = { ...layer.props.config }
      for (const key of configKeys) {
        if (previous.props.config[key] !== next.props.config[key]) config[key] = next.props.config[key]
      }
      changes.props = { ...(changes.props ?? layer.props), config }
    }
    return { ...layer, ...changes }
  })
  return {
    ...saved, layers: [...layers, ...additions],
    ...(layoutChanged && { widgetLayout: { mode: 'free', order: saved.widgetLayout?.order ?? [] } }),
  }
}

export function TabWidgetEditor({ active, language, onApply, onClose, children }) {
  const [original] = useState(() => readCanvas(active.canvas))
  const [layers, setLayers] = useState(original.layers)
  const [selectedId, select] = useState('')
  const [pickerOpen, showPicker] = useState(true)
  const [layoutChanged, setLayoutChanged] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [layoutSaved, setLayoutSaved] = useState(false)
  const savingRef = useRef(false)
  const pickerButton = useRef(null)
  const layoutDialog = useRef(null)

  useEffect(() => { pickerButton.current?.focus() }, [])

  function commitLayout(next) {
    if (next.every((layer, index) => layer === layers[index])) return
    setLayers(next)
    setLayoutChanged(true)
  }
  const gesture = useCanvasGesture(commitLayout, (layer) => layer.type === 'widget')
  const widgets = layers.filter((layer) => layer.type === 'widget')
  const visible = widgets.filter((layer) => !layer.hidden)
  const selected = visible.find((layer) => layer.id === selectedId)
  const dirty = layers.some((layer, index) => layer !== original.layers[index])

  function chooseWidget(kind, id, show) {
    setError('')
    if (!id) {
      if (widgetAtLimit(layers, kind)) {
        setError(kind + 'Limit')
        return
      }
      if (layers.length >= canvasLimit) {
        setError('widgetNoSpace')
        return
      }
      const layer = insertWidget(layers, kind)?.[0] ?? makeLayer('widget', widgets.length, { kind })
      setLayers([...layers, layer])
      select(layer.id)
      return
    }
    setLayers(layers.map((layer) => layer.id === id ? { ...layer, hidden: !show } : layer))
    if (show) select(id)
    else if (selectedId === id) select('')
  }

  async function save() {
    if (savingRef.current || gesture.preview || !dirty) return
    setError('')
    savingRef.current = true
    setSaving(true)
    const saved = await onApply(active.themeId, active.overrides, {
      keepBackground: true,
      canvas: (latest) => applyWidgetDraft(latest, original, layers, layoutChanged),
    })
    savingRef.current = false
    setSaving(false)
    if (saved) onClose()
  }

  function onLayer(event, id) {
    const layer = visible.find((item) => item.id === id)
    if (event.button !== 0 || !layer || savingRef.current) return
    showPicker(false)
    select(id)
    gesture.begin(event, 'move', layers, [id], false)
  }

  function onHandle(event, mode) {
    event.stopPropagation()
    if (!selected || savingRef.current) return
    showPicker(false)
    gesture.begin(event, mode, layers, [selected.id], false)
  }

  function onKeyDown(event) {
    if (event.key === 'Escape' && !savingRef.current) {
      if (!gesture.cancel()) onClose()
      return
    }
    if (!selected || selected.locked || savingRef.current || gesture.preview || !Object.hasOwn(directions, event.key)) return
    event.preventDefault()
    const [x, y] = directions[event.key]
    const step = event.shiftKey ? 24 : 4
    const resize = event.altKey || event.target.classList.contains('canvas-resize')
    const [next] = resize ? resizeLayers([selected], { x: x * step, y: y * step })
      : moveLayers([selected], x * step, y * step).items
    if (['x', 'y', 'width', 'height'].some((key) => next[key] !== selected[key])) {
      commitLayout(layers.map((layer) => layer.id === selected.id ? next : layer))
    }
  }

  const editor = {
    widgetsOnly: true, planeRef: gesture.planeRef, selected: selected ? [selected.id] : [],
    guides: gesture.preview?.guides ?? {}, onLayer, onHandle, onKeyDown, onLostCapture: gesture.lostCapture,
  }
  const name = (layer) => layer.props.kind === 'eventCountdown'
    ? countdownTitle(layer.props.config, language) : layer.props.config.title || t('widget_' + layer.props.kind, language)
  const canvas = { ...original, layers: gesture.preview?.layers ?? layers }
  const configDisabled = saving || Boolean(gesture.preview)
  function changeConfig(values) {
    if (values.appearance) showPicker(false)
    setLayers((current) => current.map((layer) => layer.id === selected?.id ? {
      ...layer, props: { ...layer.props, config: { ...layer.props.config, ...values } },
    } : layer))
  }

  return children(canvas, editor, <section id="tab-widget-editor" className="tab-widget-editor"
    aria-label={t('widgetEditTab', language)} onKeyDown={(event) => {
      if (event.key === 'Escape' && !savingRef.current) {
        event.stopPropagation()
        if (pickerOpen) {
          showPicker(false)
          pickerButton.current?.focus()
        } else onClose()
      }
    }}>
    <div className="tab-widget-tools">
      <div className="tab-widget-picker">
        <button type="button" ref={pickerButton} className="tab-widget-tool" aria-expanded={pickerOpen}
          aria-controls="tab-widget-options" disabled={saving} onClick={() => showPicker(!pickerOpen)}>
          {t('widgets', language)} <ChevronDown size={15} aria-hidden="true" />
        </button>
        <div id="tab-widget-options" className="tab-widget-options" hidden={!pickerOpen}>
          {widgetKinds.map((kind) => {
            const existing = widgets.filter((layer) => layer.props.kind === kind)
            const options = existing.length ? existing : [null]
            const controls = options.map((layer, index) => <label key={layer?.id ?? kind}>
              <input type="checkbox" checked={Boolean(layer && !layer.hidden)} disabled={saving || Boolean(gesture.preview)}
                onChange={(event) => chooseWidget(kind, layer?.id, event.target.checked)} />
              <span>{layer ? name(layer) : t('widget_' + kind, language)}{existing.length > 1 && ` (${index + 1})`}</span>
            </label>)
            if (kind === 'eventCountdown' && existing.length > 0) {
              controls.push(<button key="add-countdown" type="button" className="tab-add-countdown"
                disabled={configDisabled || existing.length >= countdownLimit}
                onClick={() => chooseWidget(kind)}>
                <Plus size={14} aria-hidden="true" /> {t('countdownAdd', language)} ({existing.length}/{countdownLimit})
              </button>)
            }
            return controls
          })}
        </div>
      </div>
      {visible.length > 0 && <select className="tab-widget-tool tab-widget-select" value={selected?.id ?? ''}
        aria-label={t('widgetSelectTab', language)} disabled={saving || Boolean(gesture.preview)} onChange={(event) => {
          select(event.target.value)
          showPicker(false)
          gesture.planeRef.current?.focus()
        }}>
        <option value="">{t('widgetSelectTab', language)}</option>
        {visible.map((layer, index) => <option key={layer.id} value={layer.id}>{index + 1}. {name(layer)}</option>)}
      </select>}
      {selected?.props.surface === 'glass' && <label className="tab-widget-opacity">
        <span>{t('widgetSurfaceOpacity', language)}</span>
        <input type="range" min="0" max="100" value={selected.props.surfaceOpacity} disabled={saving || Boolean(gesture.preview)}
          onChange={(event) => {
            const surfaceOpacity = event.target.valueAsNumber
            setLayers(layers.map((layer) => layer.id === selected.id ? {
              ...layer, props: { ...layer.props, surfaceOpacity },
            } : layer))
          }} />
        <output>{selected.props.surfaceOpacity}%</output>
      </label>}
      {selected?.props.kind === 'analog' && <AnalogOptions config={selected.props.config} language={language}
        disabled={configDisabled} onChange={changeConfig} />}
      {selected?.props.kind === 'eventCountdown' && <CountdownFields config={selected.props.config} language={language}
        disabled={configDisabled} onChange={changeConfig} showTitle />}
      {selected?.props.kind === 'youtube' && <YouTubeField key={selected.id} videoId={selected.props.config.videoId}
        language={language} disabled={configDisabled} onChange={(videoId) => changeConfig({ videoId })} />}
      <button type="button" className="tab-widget-tool" aria-haspopup="dialog" disabled={configDisabled}
        onClick={() => { showPicker(false); setLayoutSaved(false); layoutDialog.current.showModal() }}>
        <LayoutTemplate size={16} aria-hidden="true" /> {t('personalLayoutSave', language)}
      </button>
      <button type="button" className="tab-widget-tool tab-widget-save" disabled={!dirty || saving || Boolean(gesture.preview)}
        onClick={save}>{t(saving ? 'widgetSavingTab' : 'widgetSaveTab', language)}</button>
      <button type="button" className="tab-widget-tool" aria-label={t('cancel', language)} title={t('cancel', language)}
        onClick={onClose} disabled={saving}><X size={17} aria-hidden="true" /></button>
    </div>
    <SaveLayoutDialog dialog={layoutDialog} canvas={layoutChanged ? {
      ...canvas, widgetLayout: { ...canvas.widgetLayout, mode: 'free' },
    } : canvas}
      language={language} onSaved={() => setLayoutSaved(true)} />
    {layoutSaved && <p className="tab-widget-hint" role="status">{t('personalLayoutSaved', language)}</p>}
    <p className="tab-widget-hint">{t('widgetDragHelp', language)}</p>
    {layoutChanged && original.widgetLayout?.mode === 'auto' && <p className="tab-widget-hint">{t('widgetFreeAfterMove', language)}</p>}
    {error && <p className="tab-widget-hint" role="alert">{t(error, language)}</p>}
  </section>)
}
