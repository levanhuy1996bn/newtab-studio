import { useEffect, useId, useState } from 'react'
import { ArrowDown, ArrowUp, Check, Image, Layers, Palette, Square, X } from 'lucide-react'
import { AssetLibrary } from './AssetLibrary.jsx'
import { localPictureIds, maxSlides, needsImage, pictureControls, pictureIds, readBackground } from './background.js'
import { t } from './i18n.js'
import { StudioColor as Color, StudioRange as Range } from './StudioFields.jsx'
import { ThemeScene } from './ThemeScene.jsx'
import { createPhotoTheme, listPersonalLayouts, StudioError, watchStudio } from './studioRepository.js'
import { defaultThemeId, isCustomThemeId, sceneColors, themesById } from './themeCatalog.js'
import { syncableTheme } from './cloudModel.js'
import { LayoutPicker } from './LayoutPicker.jsx'
import { defaultStarterLayout, orderedWidgets, starterCanvas, starterLayouts } from './widgetLayouts.js'
import { photoPaletteStyle, usePhotoPalettes } from './photoPalette.js'
import { WidgetFlow } from './Widgets.jsx'

const modes = [
  ['preset', Layers, 'presetBackground'],
  ['solid', Square, 'solidBackground'],
  ['gradient', Palette, 'gradientBackground'],
  ['image', Image, 'imageBackground'],
  ['slideshow', Layers, 'slideshowBackground'],
]
const framing = ['positionX', 'positionY', 'zoom']
const adjustments = ['blur', 'brightness', 'contrast', 'saturation', 'opacity']

function BackgroundControls({ background, setBackground, language }) {
  const ids = pictureIds(background)
  const patch = (values) => setBackground((draft) => ({ ...draft, ...values }))
  const range = (key) => (
    <Range key={key} label={t(key, language)} value={background[key]} limit={pictureControls[key]}
      onChange={(value) => patch({ [key]: value })} />
  )
  const color = (key) => (
    <Color key={key} label={t(key, language)} value={background[key]}
      onChange={(value) => patch({ [key]: value })} />
  )

  function move(index, direction) {
    const next = [...ids]
    next[index] = ids[index + direction]
    next[index + direction] = ids[index]
    patch({ assetIds: next })
  }

  if (background.type === 'preset') return <p className="studio-muted">{t('presetHint', language)}</p>
  if (background.type === 'solid') return color('color')
  if (background.type === 'gradient') {
    return (
      <div className="studio-controls">
        {color('start')}
        {color('end')}
        <Range label={t('angle', language)} value={background.angle} limit={{ min: 0, max: 360, unit: '°' }}
          onChange={(angle) => patch({ angle })} />
      </div>
    )
  }
  return (
    <div className="studio-controls">
      {background.type === 'image' && ids.length > 0 && (
        <button type="button" className="text-button studio-clear" onClick={() => patch({ assetId: null })}>
          {t('clearImage', language)}
        </button>
      )}
      {background.type === 'slideshow' && (
        <>
          <Range label={t('slideInterval', language)} value={background.seconds} limit={{ min: 2, max: 120, unit: ' s' }}
            onChange={(seconds) => patch({ seconds })} />
          {ids.length > 0 && <ol className="slide-order" aria-label={t('slideOrder', language)}>
            {ids.map((id, index) => (
              <li key={id}>
                <span>{t('slide', language)} {index + 1}</span>
                <button type="button" className="icon-button" aria-label={t('moveUp', language) + ' ' + (index + 1)}
                  disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={15} aria-hidden="true" /></button>
                <button type="button" className="icon-button" aria-label={t('moveDown', language) + ' ' + (index + 1)}
                  disabled={index === ids.length - 1} onClick={() => move(index, 1)}><ArrowDown size={15} aria-hidden="true" /></button>
                <button type="button" className="icon-button" aria-label={t('removeSlide', language) + ' ' + (index + 1)}
                  onClick={() => patch({ assetIds: ids.filter((item) => item !== id) })}><X size={15} aria-hidden="true" /></button>
              </li>
            ))}
          </ol>}
        </>
      )}
      {ids.length === 0 && <p className="studio-muted">{t('selectImage', language)}</p>}
      {ids.length > 0 && (
        <>
          <label className="text-field">
            <span>{t('imageFit', language)}</span>
            <select value={background.fit} onChange={(event) => patch({ fit: event.target.value })}>
              <option value="cover">{t('imageFitCover', language)}</option>
              <option value="contain">{t('imageFitContain', language)}</option>
            </select>
          </label>
          {background.fit === 'cover' ? <>
            {framing.map(range)}
            <button type="button" className="text-button studio-clear" onClick={() => patch({ positionX: 50, positionY: 50, zoom: 100 })}>
              {t('imageCenter', language)}
            </button>
          </> : <p className="studio-muted">{t('imageFitContainHint', language)}</p>}
          <details className="studio-adjustments">
            <summary>{t('imageAdjustments', language)}</summary>
            <div className="studio-controls">
              {adjustments.map(range)}
              {color('overlayColor')}
              {range('overlayOpacity')}
            </div>
          </details>
        </>
      )}
    </div>
  )
}

export function BackgroundStudio({ theme, design, language, saving, onChange }) {
  const { background: draft, canvas, overrides } = design
  const setDraft = (change) => onChange('background', change)
  const palette = sceneColors(theme, overrides)
  const isPreset = !isCustomThemeId(theme.id)
  const pictureId = draft.type === 'preset' ? theme.wallpaper?.assetId : pictureIds(draft)[0]
  const palettes = usePhotoPalettes(pictureId)
  const picked = Object.keys(palettes ?? {}).find((id) =>
    Object.entries(palettes[id]).every(([key, value]) => overrides?.[key] === value))

  function setMode(type) {
    setDraft((current) => {
      if (current.type === type) return current
      const ids = pictureIds(current)
      return readBackground({ ...current, type, assetId: ids[0], assetIds: ids }, palette)
    })
  }

  function chooseImage(id) {
    setDraft((current) => {
      if (current.type === 'slideshow') {
        const kept = current.assetIds.filter((item) => item !== id)
        const assetIds = kept.length !== current.assetIds.length ? kept : [...kept, id].slice(0, maxSlides)
        return { ...current, assetIds }
      }
      const frame = current.assetId === id ? {} : { positionX: 50, positionY: 50, zoom: 100 }
      return readBackground({ ...current, ...frame, type: 'image', assetId: id }, palette)
    })
  }

  return <>
        <fieldset className="studio-panel studio-settings" disabled={saving} aria-label={t('backgroundType', language)}>
          <h2>{t('backgroundType', language)}</h2>
          <div className="background-modes" role="group" aria-label={t('backgroundType', language)}>
            {modes.map(([mode, Icon, label]) => (
              <button type="button" key={mode} aria-pressed={draft.type === mode} onClick={() => setMode(mode)}>
                <Icon size={17} aria-hidden="true" /> {t(label, language)}
              </button>
            ))}
          </div>
          <BackgroundControls background={draft} setBackground={setDraft} language={language} />
          {pictureId && <PhotoPalettePicker palettes={palettes} picked={picked} language={language}
            onChange={(id) => onChange('overrides', id ? palettes[id] : null)} />}
          {!syncableTheme({ id: theme.id, background: draft, canvas }) &&
            <p className="studio-muted" role="status">{t('cloudUploadTheme', language)}</p>}
        </fieldset>
        <AssetLibrary background={draft} onSelect={chooseImage} disabled={saving} language={language}
          source={isPreset ? 'bundled' : undefined} />
  </>
}

function PhotoPalettePicker({ palettes, picked, onChange, language }) {
  return <section className="photo-palette-picker" aria-label={t('photoPalette', language)}>
    <h2>{t('photoPalette', language)}</h2>
    {palettes === undefined && <p role="status">{t('photoPaletteLoading', language)}</p>}
    {palettes === null && <p role="status">{t('photoPaletteUnavailable', language)}</p>}
    {palettes && <>
      <div className="photo-palette-options">
        {Object.entries(palettes).map(([id, palette]) => <button type="button" key={id} aria-pressed={picked === id}
          onClick={() => onChange(picked === id ? null : id)}>
          <span>{t('photoPalette_' + id, language)}</span>
          <span className="photo-palette-swatches" aria-hidden="true">
            {[palette.base, palette.text, palette.accent].map((color) => <i key={color} style={{ backgroundColor: color }} />)}
          </span>
          {picked === id && <Check size={15} aria-hidden="true" />}
        </button>)}
      </div>
      <p>{t('photoPalettePreview', language)}</p>
    </>}
  </section>
}

export function PhotoThemeStudio({ language, onCreated }) {
  const [background, setBackground] = useState(() => readBackground({ type: 'image' }))
  const [layout, setLayout] = useState(defaultStarterLayout)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [paletteChoice, setPaletteChoice] = useState(null)
  const [layoutLibrary, setLayoutLibrary] = useState({ entries: [], failed: false })
  const nameErrorId = useId()
  const nameInvalid = error === 'phaseNameRequired'
  const palettes = usePhotoPalettes(background.assetId)
  const picked = paletteChoice?.assetId === background.assetId ? paletteChoice?.id : null
  const overrides = palettes?.[picked] ?? null
  const canvas = layoutLibrary.entries.find(({ id }) => id === layout)?.canvas ?? starterCanvas(layout)
  const autoArrange = canvas?.widgetLayout?.mode === 'auto'

  useEffect(() => {
    let active = true
    let revision = 0
    const load = () => {
      const current = ++revision
      listPersonalLayouts().then((entries) => {
        if (active && current === revision) {
          setLayoutLibrary({ entries, failed: false })
          setLayout((previous) => Object.hasOwn(starterLayouts, previous) || entries.some(({ id }) => id === previous)
            ? previous : defaultStarterLayout)
        }
      }).catch(() => {
        if (active && current === revision) setLayoutLibrary((previous) => ({ ...previous, failed: true }))
      })
    }
    const stop = watchStudio((part) => { if (part === 'layouts' || part === 'restore') load() })
    load()
    return () => { active = false; stop() }
  }, [])

  async function save(event) {
    event.preventDefault()
    if (busy) return
    if (!name.trim()) {
      setError('phaseNameRequired')
      event.currentTarget.elements.namedItem('themeName').focus()
      return
    }
    if (needsImage(background)) {
      setError('selectImage')
      return
    }
    setBusy(true)
    setError(null)
    try {
      await createPhotoTheme(name, background, layout, overrides)
      onCreated()
    } catch (problem) {
      setError(problem instanceof StudioError ? problem.code : 'saveError')
      setBusy(false)
    }
  }

  return <main id="main" tabIndex={-1} className="background-studio content-width">
    <div className="studio-heading">
      <div><h1>{t('photoThemeNew', language)}</h1><p>{t('photoThemeHint', language)}</p></div>
    </div>
    <div className="studio-workspace">
      <div className="photo-layout-preview">
        <ThemeScene theme={themesById.get(defaultThemeId)} background={needsImage(background) ? { type: 'solid', color: '#172b28' } : background}
          language={language} className="dialog-scene" canvas={canvas} overrides={overrides} dockWidgets={autoArrange} sampleWidgets />
        {autoArrange && <div data-photo-palette={overrides?.text ? '' : undefined} style={photoPaletteStyle(overrides)}>
          <WidgetFlow layers={orderedWidgets(canvas)} language={language} sample />
        </div>}
        <LayoutPicker value={layout} onChange={setLayout} language={language} disabled={busy} personalLayouts={layoutLibrary.entries} />
        {layoutLibrary.failed && <p className="error-message" role="alert">{t('personalLayoutReadError', language)}</p>}
      </div>
      <form className="studio-panel studio-settings" onSubmit={save} noValidate>
        <fieldset className="studio-controls" disabled={busy}>
          <div className="text-field">
            <label htmlFor={nameErrorId + '-input'}>{t('phaseName', language)}</label>
            <input id={nameErrorId + '-input'} name="themeName" className="photo-theme-name"
              value={name} maxLength={60} required placeholder={t('photoThemeNamePlaceholder', language)}
              aria-invalid={nameInvalid || undefined} aria-describedby={nameInvalid ? nameErrorId : undefined}
              onChange={(event) => {
                const value = event.target.value
                setName(value)
                if (nameInvalid && value.trim()) setError(null)
              }} />
            {nameInvalid && <p id={nameErrorId} className="error-message" role="alert">{t(error, language)}</p>}
          </div>
          <BackgroundControls background={background} setBackground={setBackground} language={language} />
          {background.assetId && <PhotoPalettePicker palettes={palettes} picked={picked} language={language}
            onChange={(id) => setPaletteChoice({ assetId: background.assetId, id })} />}
          <p className="studio-muted">{t('cloudUploadTheme', language)}</p>
          {error && !nameInvalid && <p className="error-message" role="alert">{t(error, language)}</p>}
          <button className="primary-button" type="submit">
            <Check size={17} aria-hidden="true" /> {t(busy ? 'working' : 'photoThemeSave', language)}
          </button>
        </fieldset>
      </form>
      <AssetLibrary background={background} source="uploads" language={language} disabled={busy}
        onSelect={(assetId) => {
          setBackground((current) => readBackground({ ...current, assetId, positionX: 50, positionY: 50, zoom: 100 }))
          setError((current) => current === 'selectImage' ? null : current)
        }} />
    </div>
  </main>
}
