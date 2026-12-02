import { NewTab } from './NewTab.jsx'
import { NewTabPreview } from './NewTabPreview.jsx'
import { WidgetFlow } from './Widgets.jsx'
import { previewOrigin, shareAvailable } from './shareApi.js'
import { validShareToken } from './themeShare.js'
import { createPortal } from 'react-dom'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, Focus, FolderOpen, Globe2, Heart, Image, LayoutGrid, LockKeyhole, Maximize, Monitor, Search, Settings2, Share2, SlidersHorizontal, Sparkle, SquarePlus, X } from 'lucide-react'
import { t, resultCount } from './i18n.js'
import { connectPreferences, usePreferences } from './preferences.js'
import { categories, defaultThemeId, filterThemes, galleryCategories, localized, themes, themesById } from './themeCatalog.js'
import { Clock, ThemeScene } from './ThemeScene.jsx'
import { PhotoThemeStudio } from './BackgroundStudio.jsx'
import { ThemeEditor } from './ThemeEditor.jsx'
import { readThemePreview, StudioError } from './studioRepository.js'
import { defaultStarterLayout, isDefaultClockPosition, orderedWidgets, starterCanvas } from './widgetLayouts.js'
import { LayoutPicker } from './LayoutPicker.jsx'
import { motionAttributes, useMotionPreference } from './SceneEffects.jsx'
import { TabWidgetEditor } from './TabWidgetEditor.jsx'
import { connectCloudSync, signInMango, useCloudSync } from './cloudSync.js'
import { useThemeLibrary } from './useThemeLibrary.js'
import { hasEffectChoice, liveWallpaperEnabled, readEffects, suggestedEffects, supportsLiveWallpaper } from './effects.js'
import { LiveWallpaperControl, SuggestedEffects } from './WeatherEffectControls.jsx'
import { ThemePreviewDialog } from './ThemePreviewDialog.jsx'
import { syncableTheme } from './cloudModel.js'
import { communityAvailable } from './communityApi.js'
import { pictureIds } from './background.js'
import { isProWallpaper, loadProWallpaper, proThemeIds } from './proWallpapers.js'
import { ProWallpapers, useProAccount, useProWallpaper } from './ProWallpapers.jsx'
import { cloudAvailable, readCloudSession } from './cloudAuth.js'

const MyThemes = lazy(() => import('./MyThemes.jsx').then((module) => ({ default: module.MyThemes })))
const ShareThemeDialog = lazy(() => import('./ShareDialogs.jsx').then((module) => ({ default: module.ShareThemeDialog })))
const StudioSettings = lazy(() => import('./MyThemes.jsx').then((module) => ({ default: module.StudioSettings })))
const CommunityGallery = lazy(() => import('./Community.jsx').then((module) => ({ default: module.CommunityGallery })))
const proThemes = proThemeIds.map((id) => themesById.get(id))
const builtInThemes = [...themes.filter((theme) => !isProWallpaper(theme.wallpaper?.assetId)), ...proThemes]
const gallerySections = ['builtIn', 'personal', ...(communityAvailable ? ['community'] : []), 'pro']

function Header({ page, setPage, language, setLanguage, ready }) {
  return (
    <header className="site-header">
      <div className="site-header-inner mx-auto flex items-center justify-between gap-3">
        <button className="brand" onClick={() => setPage('tab')}>
          <img className="brand-mark" src="./icons/icon-128.png" alt="" width="38" height="38" />
          <span>Mango New Tab <strong>Studio</strong></span>
        </button>
        <nav className="navigation flex items-center gap-1" aria-label={t('navigation', language)}>
          <button aria-current={page === 'tab' ? 'page' : undefined} onClick={() => setPage('tab')}>
            <Monitor size={16} aria-hidden="true" /> {t('tab', language)}
          </button>
          <button aria-current={['gallery', 'editor', 'photo'].includes(page) ? 'page' : undefined} onClick={() => setPage('gallery')}>
            <LayoutGrid size={16} aria-hidden="true" /> {t('gallery', language)}
          </button>
          <button aria-current={page === 'settings' ? 'page' : undefined} onClick={() => setPage('settings')}>
            <Settings2 size={16} aria-hidden="true" /> {t('phaseSettings', language)}
          </button>
        </nav>
        <button className="language" aria-label={t('changeLanguage', language)} disabled={!ready}
          onClick={() => setLanguage(language === 'en' ? 'vi' : 'en')}>
          <Globe2 size={17} aria-hidden="true" /> {language.toUpperCase()}
        </button>
      </div>
    </header>
  )
}

function ThemeCard({ theme, active, favorite, onFavorite, onPreview, language }) {
  const name = localized(theme.names, language)
  return (
    <article className="theme-card">
      <button className="card-open" aria-label={`${t('preview', language)} · ${name}`} onClick={onPreview}>
        <ThemeScene theme={theme} overrides={active?.overrides} background={active?.background}
          className="card-scene" still>
          {isProWallpaper(theme.wallpaper?.assetId) && <span className="pro-theme-badge"><span aria-hidden="true">★</span> PRO</span>}
          <span className="card-preview-action">{t('preview', language)} <ArrowRight size={14} aria-hidden="true" /></span>
        </ThemeScene>
        <span className="card-meta">
          <span className="card-title">{name}</span>
          <span className="card-category">{localized(categories[theme.category], language)}</span>
        </span>
      </button>
      <button className="favorite-button icon-button" aria-label={`${t('favorite', language)} · ${name}`}
        aria-pressed={favorite} onClick={onFavorite}>
        <Heart size={17} fill={favorite ? 'currentColor' : 'none'} aria-hidden="true" />
      </button>
      {active && <span className="active-badge"><Check size={13} aria-hidden="true" /> {t('applied', language)}</span>}
    </article>
  )
}

function ThemePreview({ theme, active, language, motion, focusMode, performanceMode, scheduled, tabSelection, saving, setSaving,
  onClose, onApply, onApplied, onEdit, error, shareSlot, onShare }) {
  const name = localized(theme.names, language)
  const [savedDesign, setSavedDesign] = useState(null)
  const initial = active.themeId === theme.id ? active.overrides : savedDesign?.overrides ?? theme.overrides
  const [baseDraft, setBase] = useState(null)
  const [accentDraft, setAccent] = useState(null)
  const base = baseDraft ?? initial?.base ?? theme.colors[0]
  const accent = accentDraft ?? initial?.accent ?? theme.colors[2]
  const [picked, setPicked] = useState(null)
  const [effectDraft, setEffectDraft] = useState(null)
  const [effectsSkipped, setEffectsSkipped] = useState(false)
  const [liveWallpaper, setLiveWallpaper] = useState(undefined)
  const [wallpaperOnlyPreview, setWallpaperOnlyPreview] = useState(false)
  const [fullPreview, setFullPreview] = useState(false)
  const [signInAttempted, setSignInAttempted] = useState(false)
  const accountBusy = useCloudSync((state) => state.busy)
  const accountError = useCloudSync((state) => state.error)
  const isActive = theme.id === active.themeId
  const previewDesign = isActive ? active : savedDesign
  const hasOwnLayout = isActive || savedDesign?.hasOwnLayout
  const layout = picked ?? (hasOwnLayout ? 'current' : defaultStarterLayout)
  const starter = layout !== 'current'
  const canvas = starter ? starterCanvas(layout) : previewDesign?.canvas
  const autoArrange = canvas?.widgetLayout?.mode === 'auto'
  const sceneClock = !starter && !autoArrange && canvas?.layers.find((layer) => !layer.hidden && isDefaultClockPosition(layer))
  const background = isActive ? active.background : savedDesign?.background
  const proPicture = [theme.wallpaper?.assetId, ...pictureIds(background)].find(isProWallpaper)
  const pro = useProWallpaper(proPicture)
  const account = useProAccount()
  const proBlocked = Boolean(proPicture && pro.status !== 'ready')
  const proLocked = proBlocked && pro.status === 'locked'
  const showProSignIn = proLocked && account === null && cloudAvailable()
  const visualBackground = !background || background.type === 'preset' ? theme.wallpaper : background
  const liveSupported = supportsLiveWallpaper(visualBackground)
  const suggestion = savedDesign && !savedDesign.hasOwnEffects && suggestedEffects(visualBackground)
  const previewEffects = (suggestion && effectDraft) || previewDesign?.effects
  const effects = liveWallpaper === undefined ? previewEffects : readEffects({ ...previewEffects, liveWallpaper })
  const animated = liveWallpaperEnabled(visualBackground, effects)
  const showOnlyWallpaper = animated && wallpaperOnlyPreview
  const previewMotion = fullPreview ? { ...motion, paused: true } : motion
  const displayedCanvas = showOnlyWallpaper ? { clockManaged: true, layers: [] } : canvas
  const textLayers = showOnlyWallpaper ? undefined : previewDesign?.textLayers
  const overrides = base !== theme.colors[0] || accent !== theme.colors[2] ? {
    base, accent, ...(initial?.text && base === initial.base && accent === initial.accent && { text: initial.text }),
  } : null
  const alreadyApplied = !starter && !suggestion && liveWallpaper === undefined
    && (!scheduled || tabSelection?.themeId === theme.id) && isActive
    && base === (active.overrides?.base ?? theme.colors[0])
    && accent === (active.overrides?.accent ?? theme.colors[2])

  useEffect(() => {
    let alive = true
    readThemePreview(theme.id).then((design) => {
      if (alive) setSavedDesign(design)
    }).catch(() => {
      if (alive) setSavedDesign({ hasOwnLayout: true, hasOwnEffects: true, readFailed: true })
    })
    return () => { alive = false }
  }, [theme.id])

  async function apply() {
    setSaving(true)
    const suffix = ' · ' + t('starter_' + layout, language)
    const options = {
      keepBackground: true,
      liveWallpaper,
      ...(starter && { layout: { id: layout, copyName: name.slice(0, 60 - suffix.length).trimEnd() + suffix } }),
      ...(suggestion && { effects: (latest) => hasEffectChoice(latest) ? latest
        : { ...(effectDraft ?? latest), suggestionSeen: true } }),
    }
    if (await onApply(theme.id, overrides, options)) {
      onClose()
      onApplied()
    } else setSaving(false)
  }

  return (
    <>
      {shareSlot && !proBlocked && createPortal(
        <button type="button" className="preview-nav-button preview-share-button" aria-haspopup="dialog"
          disabled={saving || !savedDesign || (!isActive && savedDesign.readFailed)} onClick={() => onShare(theme, {
            background, canvas, effects, textLayers: previewDesign?.textLayers,
          }, overrides)}><Share2 size={16} aria-hidden="true" /> {t('shareAction', language)}</button>,
        shareSlot,
      )}
      {proBlocked && <div className="pro-theme-notice pro-preview-notice" data-state={pro.status}>
        <LockKeyhole size={19} className="pro-notice-icon" aria-hidden="true" />
        <div role="status" className="pro-notice-copy">
          <strong>{t(proLocked ? 'proWallpaperRequiredTitle'
            : pro.status === 'error' ? 'proWallpaperErrorTitle' : 'proWallpaperChecking', language)}</strong>
          {proLocked && <p>{t(showProSignIn ? 'proWallpaperSignInHint' : 'proWallpaperUpgradeHint', language)}</p>}
          {pro.status === 'error' && <p>{t('proWallpaperUnavailable', language)}</p>}
        </div>
        {proLocked && (showProSignIn || previewOrigin) && <div className="pro-notice-actions">
          {showProSignIn && <button type="button" className="primary-button" disabled={accountBusy}
            onClick={() => { setSignInAttempted(true); void signInMango() }}>
            {t(signInAttempted && accountBusy ? 'working' : 'proWallpaperSignIn', language)}
          </button>}
          {previewOrigin && <a className={showProSignIn ? 'secondary-button' : 'primary-button'} href={previewOrigin + '/pro'}
            target="_blank" rel="noreferrer">{t('proWallpaperLearn', language)}</a>}
        </div>}
        {showProSignIn && signInAttempted && accountError &&
          <p className="error-message" role="alert">{t(accountError, language)}</p>}
      </div>}
      <div {...motionAttributes(effects, previewMotion)}>
        <ThemeScene theme={theme} overrides={overrides} background={background}
          textLayers={textLayers} canvas={displayedCanvas} dockWidgets={autoArrange}
          sceneClock={showOnlyWallpaper ? undefined : sceneClock}
          effects={effects} motion={previewMotion} language={language} className="dialog-scene" sampleWidgets={starter}>
          {!showOnlyWallpaper && <Clock language={language} />}
        </ThemeScene>
        {autoArrange && !showOnlyWallpaper &&
          <WidgetFlow layers={orderedWidgets(canvas).filter((layer) => !layer.hidden)} language={language} />}
      </div>
      <div className="dialog-preview-controls">
        {liveSupported && <fieldset className="dialog-wallpaper-motion" disabled={saving || !savedDesign}>
          <LiveWallpaperControl checked={animated} onChange={setLiveWallpaper} {...{ language, motion }} />
          {animated && <button type="button" className="text-button" aria-pressed={wallpaperOnlyPreview}
            onClick={() => setWallpaperOnlyPreview((visible) => !visible)}>
            {t(wallpaperOnlyPreview ? 'effectShowLayout' : 'effectShowWallpaper', language)}
          </button>}
        </fieldset>}
        <button type="button" className="secondary-button expand-theme-preview" aria-haspopup="dialog"
          disabled={saving || !savedDesign || (!isActive && savedDesign.readFailed)} onClick={() => setFullPreview(true)}>
          <Maximize size={16} aria-hidden="true" /> {t('viewAsNewTab', language)}
        </button>
      </div>
      {suggestion && !proBlocked && <SuggestedEffects suggestion={suggestion} draft={effectDraft} skipped={effectsSkipped}
        disabled={saving} {...{ language, motion }} onChange={setEffectDraft}
        onPreview={() => { setEffectDraft(suggestion); setEffectsSkipped(false); setLiveWallpaper(undefined) }}
        onSkip={() => { setEffectDraft(null); setEffectsSkipped(true); setLiveWallpaper(undefined) }} />}
      <LayoutPicker value={layout} onChange={setPicked} language={language}
        showCurrent={hasOwnLayout} disabled={saving || !savedDesign}>
        <button type="button" className="primary-button starter-apply" disabled={saving || !savedDesign || alreadyApplied || proBlocked} onClick={apply}>
          <Check size={17} aria-hidden="true" />
          {t(alreadyApplied ? 'applied' : starter && savedDesign?.hasOwnLayout
            ? 'starterApplyCopy' : scheduled ? 'scheduleApplySession' : 'apply', language)}
        </button>
      </LayoutPicker>
      <fieldset className="customization" disabled={saving}>
        <legend>{t('customize', language)}</legend>
        <div className="color-options">
          <label>{t('base', language)} <input type="color" value={base} onChange={(event) => setBase(event.target.value)} /></label>
          <label>{t('accent', language)} <input type="color" value={accent} onChange={(event) => setAccent(event.target.value)} /></label>
          <button className="text-button" disabled={!overrides} onClick={() => { setBase(theme.colors[0]); setAccent(theme.colors[2]) }}>
            {t('reset', language)}
          </button>
        </div>
      </fieldset>
      {error && <p className="error-message" role="alert">{t(error, language)}</p>}
      {fullPreview && <NewTabPreview {...{ theme, language, motion, performanceMode }}
        active={{ overrides, background, textLayers, effects, canvas: displayedCanvas }}
        focusMode={focusMode || showOnlyWallpaper} onClose={() => setFullPreview(false)} />}
      <div className="dialog-footer">
        <button className="secondary-button preview-edit-theme" disabled={saving || proBlocked} onClick={() => onEdit(theme.id)}>
          <Sparkle size={16} aria-hidden="true" /> {t('editTheme', language)}
        </button>
      </div>
    </>
  )
}

function Gallery({ active, favorites, language, openPreview, toggleFavorite, onCreatePhoto, section, setSection, personal, onCommunityApply }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const proOnly = section === 'pro'
  const results = filterThemes({ query, category: proOnly ? 'all' : category, favorites, favoritesOnly: !proOnly && favoritesOnly },
    proOnly ? proThemes : builtInThemes)
  const firstPro = results.findIndex((theme) => isProWallpaper(theme.wallpaper?.assetId))
  const freeResults = firstPro < 0 ? results : results.slice(0, firstPro)
  const proResults = firstPro < 0 ? [] : results.slice(firstPro)

  function clearFilters() {
    setQuery('')
    if (!proOnly) {
      setCategory('all')
      setFavoritesOnly(false)
    }
  }

  function renderGrid(items) {
    return <div className="theme-grid grid gap-5">
      {items.map((theme) => (
        <ThemeCard key={theme.id} theme={theme} language={language}
          active={active.themeId === theme.id ? active : null}
          favorite={favorites.has(theme.id)} onFavorite={() => toggleFavorite(theme.id)}
          onPreview={() => openPreview(theme, results)} />
      ))}
    </div>
  }

  return (
    <main id="main" tabIndex={-1} className="gallery content-width">
      <div className="gallery-heading">
        <div>
          <h1>{t('gallery', language)}</h1>
          <p>{t('galleryDescription', language)}</p>
        </div>
      </div>
      <div className="theme-library-toolbar">
        <div className="theme-section-tabs" role="group" aria-label={t('gallery', language)}>
          {gallerySections.map((id) => <button key={id} type="button" aria-pressed={section === id} onClick={() => {
            setSection(id)
            setQuery('')
          }}>
            {id === 'pro' && <span className="gallery-pro-star" aria-hidden="true">★</span>}
            {t('library_' + id, language)}
          </button>)}
        </div>
        <div className="gallery-actions">
          <label className="search-field">
            <Search size={18} aria-hidden="true" />
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
              maxLength={section === 'community' ? 80 : undefined}
              placeholder={t(section === 'community' ? 'communitySearch' : 'searchPlaceholder', language)} aria-label={t('search', language)} />
          </label>
          {section === 'personal' && <button type="button" className="primary-button" onClick={onCreatePhoto}>
            <Image size={17} aria-hidden="true" /> {t('photoThemeNew', language)}
          </button>}
        </div>
      </div>
      {section === 'personal' ? personal(query) : section === 'community'
        ? <CommunityGallery {...{ query, language }} onApply={onCommunityApply} />
        : <>
      {!proOnly && <div className="gallery-toolbar">
        <div className="filters flex flex-wrap items-center gap-2" role="group" aria-label={t('filters', language)}>
          <button className="chip" aria-pressed={category === 'all'} onClick={() => setCategory('all')}>
            {t('all', language)}
          </button>
          {galleryCategories.map(([id, names]) => (
            <button className="chip" key={id} aria-pressed={category === id} onClick={() => setCategory(id)}>
              {localized(names, language)}
            </button>
          ))}
        </div>
        <button className="chip favorite-filter" aria-pressed={favoritesOnly} onClick={() => setFavoritesOnly(!favoritesOnly)}>
          <Heart size={16} fill={favoritesOnly ? 'currentColor' : 'none'} aria-hidden="true" /> {t('favorites', language)}
        </button>
      </div>}
      <p className="results-count" role="status">{resultCount(results.length, language, proOnly)}</p>
      {results.length > 0
        ? proOnly ? renderGrid(proResults) : <>
          {freeResults.length > 0 && renderGrid(freeResults)}
          {proResults.length > 0 && <section className="gallery-pro-group" aria-labelledby="gallery-pro-heading">
            <h2 id="gallery-pro-heading"><span className="gallery-pro-star" aria-hidden="true">★</span> {t('library_pro', language)}</h2>
            {renderGrid(proResults)}
          </section>}
        </>
        : <div className="empty-state">
          <Search size={24} aria-hidden="true" />
          <p>{t('empty', language)}</p>
          <button className="secondary-button" onClick={clearFilters}>{t('clear', language)}</button>
        </div>}
      </>}
    </main>
  )
}

function TabRail({ language, focusMode, onFocus, showResume, onResume, onCustomize, onNavigate, onLanguage,
  widgetEditing, onToggleWidgets, widgetButton, onShare }) {
  const menu = useRef(null)
  const tools = [
    ['themes', FolderOpen, 'phaseThemes'], ['settings', Settings2, 'phaseSettings'],
  ]
  useEffect(() => {
    function closeOutside(event) {
      if (menu.current?.open && !menu.current.contains(event.target)) menu.current.open = false
    }
    function closeOnEscape(event) {
      if (event.key !== 'Escape' || !menu.current?.open) return
      menu.current.open = false
      menu.current.querySelector('summary').focus()
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [])
  function run(action) {
    menu.current.open = false
    menu.current.querySelector('summary').focus()
    action()
  }
  return <nav className="tab-rail" aria-label={t('navigation', language)}>
    {!focusMode && <>
      <button type="button" className="tab-rail-button" aria-label={t('gallery', language)} title={t('gallery', language)}
        onClick={() => onNavigate('builtIn')}><LayoutGrid size={20} aria-hidden="true" /></button>
      <button type="button" className="tab-rail-button" aria-label={t('widgetEditTab', language)} title={t('widgetEditTab', language)}
        aria-expanded={widgetEditing} aria-controls={widgetEditing ? 'tab-widget-editor' : undefined}
        ref={widgetButton} onClick={onToggleWidgets}><SquarePlus size={20} aria-hidden="true" /></button>
      <details ref={menu}>
      <summary className="tab-rail-button" aria-label={t('customize', language)} title={t('customize', language)}>
        <SlidersHorizontal size={20} aria-hidden="true" />
      </summary>
      <div className="tab-customize">
        <button type="button" onClick={() => run(onCustomize)}><Sparkle size={17} aria-hidden="true" /> {t('editTheme', language)}</button>
        {tools.map(([route, Icon, label]) => <button type="button" key={route}
          onClick={() => run(() => onNavigate(route))}><Icon size={17} aria-hidden="true" /> {t(label, language)}</button>)}
        {showResume && <button type="button" onClick={() => run(onResume)}>{t('scheduleResume', language)}</button>}
        <button type="button" onClick={onLanguage}><Globe2 size={17} aria-hidden="true" /> {language === 'vi' ? 'English' : 'Tiếng Việt'}</button>
      </div>
      </details>
      {onShare && <button type="button" className="tab-rail-button tab-share-button"
        aria-label={t('shareTheme', language)} aria-haspopup="dialog" onClick={onShare}>
        <Share2 size={19} aria-hidden="true" />
        <span aria-hidden="true">{t('shareTheme', language)}</span>
      </button>}
    </>}
    <button type="button" className="tab-rail-button" aria-pressed={focusMode}
      aria-label={t(focusMode ? 'focusExit' : 'focusMode', language)} title={t(focusMode ? 'focusExit' : 'focusMode', language)}
      onClick={onFocus}><Focus size={20} aria-hidden="true" /></button>
  </nav>
}

export function App() {
  return <ProWallpapers><StudioApp /></ProWallpapers>
}

function StudioApp() {
  const preferences = usePreferences()
  const { ready, language, active, favorites, error, setLanguage, toggleFavorite, applyTheme: saveTheme,
    focusMode, performanceMode, setFocusMode, tabSelection, schedule, resumeSchedule, restoreEpoch } = preferences
  const library = useThemeLibrary()
  const motion = useMotionPreference(performanceMode)
  const [initialShareToken, setInitialShareToken] = useState(() => {
    const token = new URLSearchParams(location.hash.slice(1)).get('mango-share')
    return shareAvailable && validShareToken(token) ? token : null
  })
  const [page, setPage] = useState(initialShareToken ? 'gallery' : 'tab')
  const [librarySection, setLibrarySection] = useState(initialShareToken ? 'personal' : 'builtIn')
  const [preview, setPreview] = useState(null)
  const [sharing, setSharing] = useState(null)
  const [editorThemeId, setEditorThemeId] = useState(null)
  const [editorOrigin, setEditorOrigin] = useState('tab')
  const [widgetThemeId, setWidgetThemeId] = useState(null)
  const [proError, setProError] = useState(null)
  const widgetButton = useRef(null)
  const findTheme = (id) => themesById.get(id) ?? library.custom.find((theme) => theme.id === id)
  const activeTheme = findTheme(active.themeId) ?? themesById.get(defaultThemeId)
  const editorTheme = findTheme(editorThemeId) ?? activeTheme
  const editorActive = editorTheme.id === active.themeId ? active : null
  const editorKey = editorTheme.id + ':' + restoreEpoch

  useEffect(() => {
    if (initialShareToken) history.replaceState(null, '', location.pathname + location.search)
  }, [initialShareToken])
  useEffect(connectPreferences, [])
  useEffect(connectCloudSync, [])
  useEffect(() => { document.documentElement.lang = language }, [language])
  useEffect(() => {
    if (!restoreEpoch) return
    setPreview(null)
    setSharing(null)
    setWidgetThemeId(null)
    setEditorThemeId(null)
    setPage((current) => ['editor', 'photo'].includes(current) ? 'tab' : current)
  }, [restoreEpoch])

  function navigate(next) {
    if (next === 'themes') setLibrarySection('personal')
    if (next === 'builtIn') setLibrarySection('builtIn')
    if (next === 'photo') setLibrarySection('personal')
    const destination = next === 'themes' || next === 'builtIn' ? 'gallery' : next
    if (destination === page) return
    setWidgetThemeId(null)
    setEditorThemeId(null)
    setPage(destination)
    window.scrollTo(0, 0)
  }

  function shareTheme(theme, design, overrides) {
    setSharing({ theme, design, overrides, supported: syncableTheme({ ...design, id: theme.id }) })
  }

  function openPreview(theme, sequence = themes) {
    setProError(null)
    const index = sequence.findIndex(({ id }) => id === theme.id)
    setPreview({ theme, sequence: index === -1 ? [theme, ...sequence] : sequence, index: Math.max(0, index) })
  }

  function selectPreview(theme) {
    setProError(null)
    setPreview((current) => {
      if (!current) return current
      const index = current.sequence.findIndex(({ id }) => id === theme.id)
      return { ...current, theme, index: index === -1 ? current.index : index }
    })
  }

  function openEditor(id) {
    setPreview(null)
    setEditorOrigin(page === 'tab' ? 'tab' : 'gallery')
    setEditorThemeId(id)
    setWidgetThemeId(null)
    setPage('editor')
    window.scrollTo(0, 0)
  }

  const isTab = page === 'tab' && ready
  const activeProPicture = [
    activeTheme.wallpaper?.assetId, ...pictureIds(active.background),
  ].find(isProWallpaper)
  const activePro = useProWallpaper(isTab ? activeProPicture : null)
  const activeProBlocked = isTab && Boolean(activeProPicture) && activePro.status !== 'ready'
  async function applyTheme(id, overrides, changes) {
    setProError(null)
    try {
      const theme = findTheme(id)
      const background = changes?.background === undefined ? (await readThemePreview(id)).background : changes.background
      const ids = [...new Set([theme?.wallpaper?.assetId, ...pictureIds(background)].filter(isProWallpaper))]
      if (ids.length) {
        const session = cloudAvailable() ? await readCloudSession() : null
        for (const image of ids) {
          const result = await loadProWallpaper(session?.userId, image)
          if (result.status !== 'ready') throw new StudioError(
            result.status === 'locked' ? 'proWallpaperLocked' : 'proWallpaperUnavailable')
        }
        const current = await readCloudSession()
        if (current?.userId !== session.userId || current.loginId !== session.loginId) {
          throw new StudioError('proWallpaperLocked')
        }
      }
    } catch (failure) {
      setProError(failure instanceof StudioError ? failure.code : 'proWallpaperUnavailable')
      return false
    }
    return saveTheme(id, overrides, changes)
  }
  const widgetEditing = isTab && !focusMode && widgetThemeId === activeTheme.id
  useEffect(() => {
    if (widgetThemeId && widgetThemeId !== activeTheme.id) setWidgetThemeId(null)
  }, [widgetThemeId, activeTheme.id])

  function closeWidgets() {
    setWidgetThemeId(null)
    widgetButton.current?.focus()
  }

  function saveCountdown(id, config) {
    return applyTheme(activeTheme.id, active.overrides, { keepBackground: true, canvas: (latest) => {
      if (!latest.layers.some((layer) => layer.id === id && layer.props.kind === 'eventCountdown')) {
        throw new StudioError('widgetSaveError')
      }
      return { ...latest, layers: latest.layers.map((layer) => layer.id === id
        ? { ...layer, props: { ...layer.props, config } } : layer) }
    } })
  }
  const tabProps = {
    theme: activeProBlocked ? { ...activeTheme, wallpaper: null } : activeTheme,
    active: activeProBlocked && pictureIds(active.background).some(isProWallpaper) ? { ...active, background: null } : active,
    language, motion, focusMode, saveCountdown,
  }
  const openPhotoStudio = () => navigate('photo')
  return (
    <div className={isTab ? (focusMode ? 'immersive-tab focus-tab' : 'immersive-tab') : undefined}
      data-performance={isTab && performanceMode || undefined}>
      <a className="skip-link" href="#main">{t('skip', language)}</a>
      {isTab ? <TabRail language={language} focusMode={focusMode} onFocus={() => {
        setWidgetThemeId(null)
        setFocusMode(!focusMode)
      }} widgetEditing={widgetEditing} widgetButton={widgetButton}
        onToggleWidgets={() => widgetEditing ? closeWidgets() : setWidgetThemeId(activeTheme.id)}
        onShare={shareAvailable && active.themeId === activeTheme.id
          ? () => shareTheme(activeTheme, active, active.overrides) : undefined}
        showResume={Boolean(tabSelection && schedule.mode !== 'off')} onResume={resumeSchedule} onNavigate={navigate}
        onCustomize={() => openEditor(activeTheme.id)} onLanguage={() => setLanguage(language === 'en' ? 'vi' : 'en')} />
        : page !== 'editor' && <Header page={page} setPage={navigate} language={language} setLanguage={setLanguage} ready={ready} />}
      {(error || proError) && !preview && (page === 'tab' || page === 'gallery')
        && <p className="error-banner error-message content-width" role="alert">{t(proError ?? error, language)}</p>}
      {activeProBlocked && activePro.status !== 'loading' && !focusMode &&
        <div className="pro-theme-notice pro-tab-notice">
          <p role="status">{t(activePro.status === 'error' ? 'proWallpaperUnavailable' : 'proWallpaperActiveLocked', language)}</p>
          <button type="button" className="secondary-button" onClick={() => navigate('builtIn')}>{t('gallery', language)}</button>
        </div>}
      <Suspense fallback={<main id="main" className="content-width loading" role="status">{t('loading', language)}</main>}>
      {!ready
        ? <main id="main" tabIndex={-1} className="content-width loading" role="status">{t('loading', language)}</main>
        : page === 'tab'
          ? widgetEditing
            ? <TabWidgetEditor key={widgetThemeId} {...{ active, language }} onApply={applyTheme} onClose={closeWidgets}>
              {(canvas, canvasEditor, widgetTools) => <NewTab {...tabProps} {...{ canvas, canvasEditor, widgetTools }} />}
            </TabWidgetEditor>
            : <NewTab key={restoreEpoch} {...tabProps} />
          : page === 'settings' ? <StudioSettings {...{ preferences, library, activeTheme }} />
          : page === 'photo' ? <PhotoThemeStudio language={language} onCreated={() => navigate('themes')} />
          : page === 'editor' ? <ThemeEditor key={editorKey} theme={editorTheme} current={editorActive}
            {...{ language, motion, performanceMode, focusMode }} error={proError ?? error}
            onApply={applyTheme} onApplied={() => navigate('tab')} onExit={() => navigate(editorOrigin)} />
          : <Gallery {...{ active, favorites, language, openPreview, toggleFavorite }} onCreatePhoto={openPhotoStudio}
            section={librarySection} setSection={setLibrarySection}
            onCommunityApply={async (copy) => {
              if (!await applyTheme(copy.id, copy.overrides, { keepBackground: true })) return false
              navigate('tab')
              return true
            }}
            personal={(query) => <MyThemes {...{ activeTheme, active, library, language, applyTheme, navigate, query }}
              initialShareToken={initialShareToken} clearShareToken={() => setInitialShareToken(null)}
              onPreview={openPreview} onEditor={openEditor} />} />}
      </Suspense>
      {preview && <ThemePreviewDialog {...preview} language={language} customThemes={library.custom}
        allowShare={shareAvailable} onClose={() => setPreview(null)} onSelect={selectPreview}>
        {({ saving, setSaving, close, shareSlot }) => <ThemePreview key={preview.theme.id} theme={preview.theme}
          {...{ active, language, motion, focusMode, performanceMode, saving, setSaving, tabSelection, shareSlot }} error={proError ?? error}
          scheduled={schedule.mode !== 'off'}
          onClose={close} onApply={applyTheme} onApplied={() => navigate('tab')} onEdit={openEditor} onShare={shareTheme} />}
      </ThemePreviewDialog>}
      <Suspense fallback={null}>
        {sharing && <ShareThemeDialog {...sharing} language={language} onClose={() => setSharing(null)}
          openSettings={() => { setSharing(null); setPreview(null); navigate('settings') }} />}
      </Suspense>
    </div>
  )
}
