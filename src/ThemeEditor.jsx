import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, Image, LayoutGrid, Sparkles, Type, X } from 'lucide-react'
import { BackgroundStudio } from './BackgroundStudio.jsx'
import { EffectsStudio } from './EffectsStudio.jsx'
import { TextEditor } from './TextEditor.jsx'
import { VisualEditor } from './VisualEditor.jsx'
import { NewTab } from './NewTab.jsx'
import { newTextLayer, maxTextLayers } from './typography.js'
import { localPictureIds, needsImage } from './background.js'
import { isCustomThemeId, readDesignPart } from './studioData.js'
import { readThemeEditor, saveThemeDraft } from './studioRepository.js'
import { localized } from './themeCatalog.js'
import { t } from './i18n.js'

const panels = [
  ['canvas', LayoutGrid, null],
  ['textLayers', Type, TextEditor],
  ['background', Image, BackgroundStudio],
  ['effects', Sparkles, EffectsStudio],
]

function EditorWorkspace({ theme, loaded, current, language, motion, focusMode, performanceMode,
  error, onApply, onApplied, onExit }) {
  const [panel, setPanel] = useState(null)
  const [panelOpen, setPanelOpen] = useState(false)
  const [replay, setReplay] = useState(0)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState(Object.keys(loaded.changes).length ? 'phaseDraftSaved' : '')
  const [design, setDesign] = useState(() => ({
    ...loaded.design,
    overrides: current ? current.overrides : loaded.design.overrides ?? theme.overrides ?? null,
    ...loaded.changes,
    background: (Object.hasOwn(loaded.changes, 'background') ? loaded.changes.background
      : current ? current.background : loaded.design.background) ?? { type: 'preset' },
  }))
  const [selectedId, setSelectedId] = useState(() => design.textLayers[0]?.id ?? null)
  const textInput = useRef(null)
  const toolButtons = useRef({})
  const draft = useRef(design)
  const draftValues = useRef({ ...loaded.draftValues })
  const pending = useRef(Promise.resolve())
  const failedParts = useRef(new Set())
  const applying = useRef(false)
  const blocked = !isCustomThemeId(theme.id) && localPictureIds(design.background).length > 0
  const missingImage = needsImage(design.background)

  const onChange = useCallback((part, value) => {
    if (applying.current) return
    const previous = draft.current
    const next = typeof value === 'function' ? value(previous[part]) : value
    if (next === previous[part]) return
    const normalized = readDesignPart(part, next)
    draft.current = { ...previous, [part]: next }
    draftValues.current[part] = normalized
    setDesign(draft.current)
    pending.current = pending.current.then(async () => {
      try {
        await saveThemeDraft(theme.id, part, normalized)
        failedParts.current.delete(part)
      } catch {
        failedParts.current.add(part)
      }
      setStatus(failedParts.current.size ? 'phaseDraftError' : 'phaseDraftSaved')
    })
  }, [theme.id])

  async function apply() {
    if (applying.current || blocked || missingImage) return
    applying.current = true
    setSaving(true)
    await pending.current
    const changes = Object.fromEntries(Object.keys(draftValues.current).filter((part) => part !== 'overrides')
      .map((part) => [part, draft.current[part]]))
    if (await onApply(theme.id, draft.current.overrides, { ...changes, keepBackground: true, draftValues: draftValues.current })) {
      onApplied()
    } else {
      applying.current = false
      setSaving(false)
    }
  }

  function addText(options = {}) {
    if (draft.current.textLayers.length >= maxTextLayers || applying.current) return
    const layer = newTextLayer({ ...options, language })
    const index = draft.current.textLayers.length
    layer.position = { x: 35, y: 22 + index * 5 }
    if (!options.entry && !options.daily) layer.text = t('canvasNewText', language)
    onChange('textLayers', (layers) => [...layers, layer])
    setSelectedId(layer.id)
    setPanel('textLayers')
    setPanelOpen(true)
    if (!options.entry && !options.daily) window.requestAnimationFrame(() => {
      textInput.current?.focus()
      textInput.current?.select()
    })
  }

  function closePanel() {
    setPanelOpen(false)
    toolButtons.current[panel]?.focus({ preventScroll: true })
  }

  async function exit() {
    if (applying.current) return
    await pending.current
    onExit()
  }

  const textEditor = panel === 'textLayers' && !saving ? {
    selected: selectedId,
    select: setSelectedId,
    move: (id, position) => onChange('textLayers', (layers) => layers.map((layer) =>
      layer.id === id ? { ...layer, position } : layer)),
  } : undefined
  const Panel = panels.find(([id]) => id === panel)?.[2]

  return <VisualEditor {...{ theme, design, language, saving, onChange }} active={panel === 'canvas'}
    onAddText={addText} canAddText={design.textLayers.length < maxTextLayers}>
    {({ canvas, editor, controls, dragging }) => <div className="immersive-tab direct-theme-editor"
      data-performance={performanceMode || undefined} onKeyDown={(event) => {
        if (event.key !== 'Escape' || event.defaultPrevented || dragging || saving || event.nativeEvent.isComposing) return
        if (panelOpen) closePanel()
        else if (panel) setPanel(null)
        else void exit()
      }}>
      <NewTab {...{ theme, language, motion, focusMode, canvas, textEditor, replay }}
        active={design} canvasEditor={editor} editMode />
      <div className="direct-editor-top">
        <header className="direct-editor-toolbar" aria-label={t('editTheme', language)}>
          <h1 className="sr-only">{t('editTheme', language)} · {localized(theme.names, language)}</h1>
          <div className="direct-editor-tools" role="group" aria-label={t('editThemeSections', language)}>
            {panels.map(([id, Icon]) => <button key={id} type="button" disabled={saving || dragging}
              ref={(element) => { toolButtons.current[id] = element }}
              aria-expanded={panelOpen && panel === id} data-active={panel === id || undefined}
              aria-controls="direct-theme-panel" onClick={() => {
                setPanelOpen(panel !== id || !panelOpen)
                setPanel(id)
              }}>
              <Icon size={15} aria-hidden="true" /> {t('directEdit_' + id, language)}
            </button>)}
          </div>
          <div className="direct-editor-actions">
            <button type="button" disabled={saving || dragging} onClick={exit}>{t('exitThemeEditor', language)}</button>
            <button type="button" className="direct-editor-apply" disabled={saving || dragging || blocked || missingImage} onClick={apply}>
              <Check size={16} aria-hidden="true" /> {t(saving ? 'working' : 'editThemeApply', language)}
            </button>
          </div>
        </header>
        <p className="direct-editor-status" role="status">{status ? t(status, language) : ''}</p>
        {error && <p className="direct-editor-message" role="alert">{t(error, language)}</p>}
        {blocked && <p className="direct-editor-message" role="status">{t('photoThemePreserve', language)}</p>}
        {missingImage && <p className="direct-editor-message" role="status">{t('selectImage', language)}</p>}
      </div>
      <aside id="direct-theme-panel" className="direct-editor-panel" hidden={!panelOpen} aria-labelledby="direct-theme-panel-title">
        {panel && <>
          <div className="direct-editor-panel-heading">
            <h2 id="direct-theme-panel-title">{t('directEdit_' + panel, language)}</h2>
            <button type="button" className="icon-button" disabled={dragging} aria-label={t('closeEditorPanel', language)}
              onClick={closePanel}><X size={17} aria-hidden="true" /></button>
          </div>
          <fieldset className="direct-editor-panel-content" disabled={saving}>
            {controls}
            {Panel && <Panel {...{ theme, design, language, motion, saving, onChange, selectedId, setSelectedId }}
              contentRef={textInput} onAddText={addText} onReplay={() => setReplay((value) => value + 1)} />}
          </fieldset>
        </>}
      </aside>
    </div>}
  </VisualEditor>
}

export function ThemeEditor(props) {
  const { theme, language } = props
  const [loaded, setLoaded] = useState(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let active = true
    readThemeEditor(theme.id).then((value) => { if (active) setLoaded(value) })
      .catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [theme.id])

  if (loaded) return <EditorWorkspace {...props} loaded={loaded} />
  return <main id="main" className="content-width loading">
    <h1>{t('editTheme', language)}</h1>
    <p role={failed ? 'alert' : 'status'}>{t(failed ? 'readError' : 'loading', language)}</p>
    <button type="button" className="secondary-button" onClick={props.onExit}>{t('exitThemeEditor', language)}</button>
  </main>
}
