import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { CountdownSaveContext } from './Countdown.jsx'
import { CreatorProjects } from './CreatorProjects.jsx'
import { Clock, ThemeScene } from './ThemeScene.jsx'
import { WidgetFlow } from './Widgets.jsx'
import { t } from './i18n.js'
import { motionAttributes } from './SceneEffects.jsx'
import { photoPaletteStyle } from './photoPalette.js'
import { defaultLinksId, defaultQuoteId, defaultSearchId, defaultWidgetId } from './studioData.js'
import { localized } from './themeCatalog.js'
import { isDefaultClockPosition, orderedWidgets } from './widgetLayouts.js'
import { hasClockWidget } from './widgetModel.js'

const previewCountdownSave = () => false

function TabWidgetPages({ widgets, language, themeId, width, height, compact, rotateQuotes, sample, preview, editMode, canvasEditor }) {
  const [page, setPage] = useState(0)
  const quoteIds = [defaultQuoteId, defaultWidgetId(defaultQuoteId, themeId)]
  const defaultQuoteOnly = widgets.length === 1 && widgets[0].props.kind === 'quote'
  const starterIds = [...quoteIds, defaultWidgetId(defaultSearchId, themeId), defaultWidgetId(defaultLinksId, themeId)]
  const starterStack = compact && widgets.every(({ id }) => starterIds.includes(id))
  const singleColumn = defaultQuoteOnly || starterStack
  const columns = singleColumn ? 1 : Math.max(1, Math.min(4, Math.floor((Math.min(width - 76, 920) + 10) / 220)))
  const perPage = starterStack && height >= 700 ? 3 : columns * (height < 620 ? 1 : 2)
  const total = Math.ceil(widgets.length / perPage)
  const current = Math.min(page, total - 1)
  const visible = widgets.slice(current * perPage, (current + 1) * perPage)
  return <div className={singleColumn ? 'tab-widget-pages tab-widget-pages-aligned' : 'tab-widget-pages'}
    style={{ '--widget-columns': columns }}>
    <WidgetFlow layers={widgets} visibleIds={new Set(visible.map(({ id }) => id))} language={language} rotateQuotes={rotateQuotes}
      live={!sample} sample={sample} inert={preview || (editMode && !canvasEditor) || undefined}
      edit={editMode ? canvasEditor : undefined}
      className={compact ? 'tab-widget-flow widget-dock' : 'tab-widget-flow'} />
    {total > 1 && <div className="widget-pager" role="group" aria-label={t('widgetPage', language)}>
      <button type="button" className="tab-rail-button" disabled={current === 0}
        aria-label={t('previousWidgets', language)} onClick={() => setPage(current - 1)}><ChevronLeft size={18} aria-hidden="true" /></button>
      <span aria-live="polite">{current + 1} / {total}</span>
      <button type="button" className="tab-rail-button" disabled={current === total - 1}
        aria-label={t('nextWidgets', language)} onClick={() => setPage(current + 1)}><ChevronRight size={18} aria-hidden="true" /></button>
    </div>}
  </div>
}

export function NewTab({ theme, active, language, motion, focusMode, saveCountdown, canvas = active.canvas,
  canvasEditor, textEditor, widgetTools, sample = false, preview = false, previewViewport, editMode = false, replay = 0 }) {
  const readViewport = () => ({ width: window.innerWidth, height: window.innerHeight })
  const main = useRef(null)
  const [windowViewport, setViewport] = useState(readViewport)
  const { width, height } = previewViewport ?? windowViewport
  useEffect(() => {
    const resize = () => setViewport(readViewport())
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])
  useEffect(() => {
    if (!replay) return
    for (const animation of main.current.getAnimations({ subtree: true })) {
      if (animation.animationName?.startsWith('content-')) animation.currentTime = 0
    }
  }, [replay])
  const compact = width <= 720
  const autoArrange = canvas?.widgetLayout?.mode === 'auto'
  const widgets = (autoArrange ? orderedWidgets(canvas)
    : canvas?.layers.filter((layer) => layer.type === 'widget') ?? []).filter((layer) => !layer.hidden)
  const sceneClock = (editMode || !canvasEditor) && !autoArrange && widgets.find(isDefaultClockPosition)
  const docked = sceneClock ? widgets.filter(({ id }) => id !== sceneClock.id) : widgets
  const dockWidgets = (editMode || !canvasEditor) && (autoArrange || compact)
  const flow = dockWidgets && docked.length > 0
  const hasSceneContent = sceneClock || (!canvas?.clockManaged && !hasClockWidget(canvas))
    || active.textLayers?.some((layer) => layer.mode === 'daily' || layer.text.trim())
    || canvas?.layers.some((layer) => layer.type !== 'widget' && !layer.hidden)
  const { style, ...motionProps } = motionAttributes(active.effects, motion)
  const Container = preview ? 'div' : 'main'
  return (
    <CountdownSaveContext.Provider value={preview || editMode ? previewCountdownSave : saveCountdown}>
      <Container ref={main} id={preview ? undefined : 'main'} tabIndex={preview ? undefined : -1} className="new-tab" {...motionProps}
        data-photo-palette={active.overrides?.text ? '' : undefined} style={{ ...style, ...photoPaletteStyle(active.overrides) }}>
        {widgetTools}
        <ThemeScene theme={theme} overrides={active.overrides} background={active.background}
          textLayers={active.textLayers} textEditor={textEditor} canvas={canvas} canvasEditor={canvasEditor}
          effects={active.effects} motion={motion} language={language} replay={replay}
          className={flow ? `tab-scene tab-scene-flow${hasSceneContent ? '' : ' tab-scene-empty'}` : 'tab-scene'}
          liveWidgets={(editMode || !canvasEditor) && !sample} readOnlyWidgets={editMode || undefined}
          sampleWidgets={sample} dockWidgets={dockWidgets} sceneClock={sceneClock}
          inert={preview || undefined}>
          <Clock language={language} />
        </ThemeScene>
        {flow && <TabWidgetPages key={theme.id} themeId={theme.id} widgets={docked}
          sample={sample} rotateQuotes={!motion.disabled && !motion.paused}
          {...{ language, width, height, compact, preview, editMode, canvasEditor }} />}
        {!focusMode && <div className="tab-bottom-bar" inert={preview || editMode || undefined}>
          {(!canvasEditor || editMode) && <CreatorProjects />}
          <div className="tab-caption"><h1>{localized(theme.names, language)}</h1></div>
        </div>}
      </Container>
    </CountdownSaveContext.Provider>
  )
}

