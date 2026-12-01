import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ChevronDown, Download, FolderOpen, Link2, Plus, Send, Share2, Sparkle, Upload, X } from 'lucide-react'
import { t } from './i18n.js'
import { restoreStudioData } from './preferences.js'
import { defaultWorkspaceId, isCustomThemeId } from './studioData.js'
import { createTransfer, readTransfer } from './studioTransfer.js'
import { discardThemeDrafts, removeCustomTheme, removeWorkspace, saveCustomTheme, saveWorkspace, StudioError } from './studioRepository.js'
import { filterThemes, localized, themesById } from './themeCatalog.js'
import { ThemeScene } from './ThemeScene.jsx'
import { CloudSyncPanel } from './CloudSyncPanel.jsx'
import { syncableTheme } from './cloudModel.js'
import { shareAvailable } from './shareApi.js'
import { ImportShareDialog, ShareThemeDialog } from './ShareDialogs.jsx'
import { ThemeScheduleSettings } from './EffectsStudio.jsx'
import { CommunitySubmission } from './Community.jsx'
import { communityAvailable, communityStatusKey, listMyCommunityThemes } from './communityApi.js'
import { useCloudSync } from './cloudSync.js'

function download(blob, name) {
  const browserUrl = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = browserUrl
  link.download = name
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(browserUrl), 30_000)
}

function studioError(error) {
  return error instanceof StudioError ? error.code : error.name === 'QuotaExceededError' ? 'quotaError' : 'saveError'
}

export function TransferPanel({ language }) {
  const [candidate, setCandidate] = useState(null)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState(null)
  const [confirm, setConfirm] = useState(false)
  const input = useRef(null)

  async function run(operation) {
    setStatus(null)
    setBusy(true)
    try {
      await operation()
    } catch (error) {
      setStatus({ error: true, key: studioError(error) })
    } finally {
      setBusy(false)
    }
  }

  function openFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setCandidate(null)
    setConfirm(false)
    void run(async () => {
      const data = await readTransfer(file, t('phaseImported', language))
      setCandidate({ data, name: file.name })
    })
  }

  function install(mode) {
    const { data } = candidate
    void run(async () => {
      const pending = await restoreStudioData(data, mode, (id) => localized(themesById.get(id)?.names ?? ['', ''], language)
        || t('phaseImported', language))
      setCandidate(null)
      setConfirm(false)
      setStatus({ key: pending && !pending.persisted ? 'phaseRestorePending' : 'phaseImportDone' })
    })
  }

  return <section className="studio-panel phase-panel">
    <h2>{t('phaseTransfer', language)}</h2>
    <div className="phase-actions">
      <button type="button" className="secondary-button" disabled={busy} onClick={() => run(async () => {
        const file = await createTransfer()
        download(file, 'newtab-studio-backup.json')
        setStatus({ key: 'phaseExportDone' })
      })}><Download size={16} aria-hidden="true" /> {t('phaseBackup', language)}</button>
      <button type="button" className="secondary-button" disabled={busy} onClick={() => input.current?.click()}>
        <Upload size={16} aria-hidden="true" /> {t('phaseOpenFile', language)}</button>
      <input ref={input} type="file" accept=".json,application/json" onChange={openFile} hidden />
    </div>
    <p className="studio-muted">{t('phaseBackupHint', language)}</p>
    {candidate && <div className="phase-import-preview">
      <strong>{candidate.name}</strong>
      <ul>
        {[
          ['phaseThemeCount', candidate.data.themes.length], ['phaseAssetCount', candidate.data.assets.length],
          ['phaseWorkspaceCount', candidate.data.workspaces.length], ['phaseDraftCount', candidate.data.drafts.length],
          ['phaseWidgetCount', candidate.data.widgets.length],
        ].map(([key, size]) => <li key={key}>{t(key, language)} <strong>{size}</strong></li>)}
      </ul>
      <p className="studio-muted">{t('phaseMergeHint', language)}</p>
      {confirm && <p role="status">{t('phaseReplaceWarning', language)}</p>}
      <div className="phase-actions">
        <button type="button" className="primary-button" disabled={busy || confirm} onClick={() => install('merge')}>
          {t('phaseMerge', language)}
        </button>
        {candidate.data.full && <button type="button" className="secondary-button" disabled={busy}
          onClick={() => confirm ? install('replace') : setConfirm(true)}>
          {t(confirm ? 'phaseConfirmReplace' : 'phaseReplace', language)}
        </button>}
        <button type="button" className="secondary-button" disabled={busy}
          onClick={() => { setCandidate(null); setConfirm(false) }}>{t('cancel', language)}</button>
      </div>
    </div>}
    {busy && <p role="status">{t('working', language)}</p>}
    {status && <p role={status.error ? 'alert' : 'status'} className={status.error ? 'error-message' : 'studio-muted'}>
      {t(status.key, language)}
    </p>}
  </section>
}

function ThemeDetailsDialog({ form, setForm, language, library, workspaceName, busy, designs, error, onSave, onClose }) {
  const dialog = useRef(null)
  const [nameMissing, setNameMissing] = useState(false)
  const title = form.kind === 'workspace' ? form.id ? 'phaseRename' : 'phaseNewWorkspace'
    : form.kind === 'rename' ? 'phaseEditTheme' : 'phaseCopyCurrent'
  const issue = nameMissing ? 'phaseNameRequired' : error
  useLayoutEffect(() => {
    const element = dialog.current
    const trigger = document.activeElement
    element.showModal()
    return () => {
      element.close()
      if (trigger?.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [])
  return <dialog className="theme-details-dialog" ref={dialog} aria-labelledby="theme-details-title"
    onCancel={(event) => { event.preventDefault(); if (!busy) onClose() }}>
    <form noValidate onSubmit={(event) => {
      if (!form.name.trim()) {
        event.preventDefault()
        setNameMissing(true)
        event.currentTarget.elements.namedItem('name').focus()
      } else onSave(event)
    }}>
      <header>
        <div><h2 id="theme-details-title">{t(title, language)}</h2>
          {form.theme && <p className="studio-muted">{localized(form.theme.names, language)}</p>}
        </div>
        <button type="button" className="secondary-button theme-details-close" disabled={busy}
          aria-label={t('closeForm', language)} onClick={onClose}><X size={17} aria-hidden="true" /></button>
      </header>
      <label className="text-field"><span>{t('phaseName', language)}</span>
        <input name="name" className="photo-theme-name" required value={form.name} maxLength={60} autoFocus disabled={busy}
          aria-invalid={nameMissing || undefined} aria-describedby={issue ? 'theme-details-error' : undefined}
          onChange={(event) => { setNameMissing(false); setForm({ ...form, name: event.target.value }) }} />
      </label>
      {form.kind !== 'workspace' && <label className="text-field"><span>{t('phaseWorkspace', language)}</span>
        <select value={form.workspaceId} disabled={busy}
          onChange={(event) => setForm({ ...form, workspaceId: event.target.value })}>
          {library.workspaces.map((item) => <option key={item.id} value={item.id}>{workspaceName(item)}</option>)}
        </select>
      </label>}
      {form.theme && !syncableTheme(designs.get(form.theme.id) ?? form.theme) &&
        <p className="studio-muted">{t('cloudUploadTheme', language)}</p>}
      {issue && <p id="theme-details-error" className="error-message" role="alert">{t(issue, language)}</p>}
      <div className="phase-actions theme-details-actions">
        <button type="button" className="secondary-button" disabled={busy} onClick={onClose}>{t('cancel', language)}</button>
        <button type="submit" className="primary-button" disabled={busy}>{t(busy ? 'working' : 'widgetSaveTab', language)}</button>
      </div>
    </form>
  </dialog>
}

export function MyThemes({ activeTheme, active, library, language, onPreview, onEditor, applyTheme, navigate, initialShareToken, clearShareToken, query }) {
  const [workspace, setWorkspace] = useState(defaultWorkspaceId)
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [deletion, setDeletion] = useState(null)
  const [sharing, setSharing] = useState(null)
  const [importing, setImporting] = useState(Boolean(initialShareToken))
  const [shareSaved, setShareSaved] = useState(false)
  const [submission, setSubmission] = useState(null)
  const [submissions, setSubmissions] = useState(null)
  const email = useCloudSync((state) => state.email)
  useEffect(() => {
    if (!communityAvailable || !email) return
    let active = true
    listMyCommunityThemes().then((items) => {
      if (active) setSubmissions({ email, items })
    }).catch(() => {})
    return () => { active = false }
  }, [email])
  const ownSubmissions = submissions?.email === email ? submissions.items : []
  function closeImport() {
    setImporting(false)
    clearShareToken()
  }

  const workspaceName = (item) => item.name || t('phaseDefaultWorkspace', language)
  const selected = library.workspaces.find(({ id }) => id === workspace) ?? library.workspaces[0]
  const saved = new Set([...library.saved.map(({ id }) => id), ...library.drafts])
  const designs = new Map(library.saved.map((theme) => [theme.id, theme]))
  const themePalette = (theme) => active.themeId === theme.id ? active.overrides : designs.get(theme.id)?.overrides ?? theme.overrides
  const records = filterThemes({ query }, [
    ...library.custom.filter((theme) => theme.workspaceId === selected.id),
    ...(selected.id === defaultWorkspaceId ? [...saved].map((id) => themesById.get(id)).filter(Boolean) : []),
  ])

  function chooseForm(kind, theme) {
    setError(null)
    setDeletion(null)
    setForm({
      kind, theme,
      name: theme ? localized(theme.names, language) : '',
      workspaceId: theme?.workspaceId ?? selected.id,
    })
  }

  async function run(operation) {
    setBusy(true)
    setError(null)
    try {
      await operation()
    } catch (problem) {
      setError(studioError(problem))
    } finally {
      setBusy(false)
    }
  }

  function save(event) {
    event.preventDefault()
    void run(async () => {
      if (form.kind === 'workspace') {
        setWorkspace(await saveWorkspace(form.name, form.id))
      } else {
        await saveCustomTheme({
          ...(form.kind === 'rename' ? { id: form.theme.id } : { sourceId: form.theme.id }),
          workspaceId: form.workspaceId, name: form.name,
          overrides: themePalette(form.theme),
        })
        setWorkspace(form.workspaceId)
      }
      setForm(null)
    })
  }

  function remove(target) {
    if (deletion !== target.id) {
      setDeletion(target.id)
      return
    }
    void run(async () => {
      if (isCustomThemeId(target.id)) await removeCustomTheme(target.id)
      else {
        await removeWorkspace(target.id)
        setWorkspace(defaultWorkspaceId)
      }
      setDeletion(null)
    })
  }

  return <div className="personal-theme-library">
    <section className="studio-panel phase-panel">
      <div className="phase-actions">
        <label className="text-field"><span>{t('phaseWorkspace', language)}</span>
          <span className="phase-workspace-picker">
            <select value={selected.id} onChange={(event) => { setWorkspace(event.target.value); setDeletion(null); setForm(null) }}>
              {library.workspaces.map((item) => <option key={item.id} value={item.id}>{workspaceName(item)}</option>)}
            </select>
            <ChevronDown size={15} aria-hidden="true" />
          </span>
        </label>
        <button type="button" className="secondary-button" disabled={busy}
          onClick={() => chooseForm('workspace')}><FolderOpen size={16} aria-hidden="true" /> {t('phaseNewWorkspace', language)}</button>
        {selected.id !== defaultWorkspaceId && <>
          <button type="button" className="secondary-button" disabled={busy} onClick={() => {
            setForm({ kind: 'workspace', id: selected.id, name: selected.name })
            setDeletion(null)
          }}>{t('phaseRename', language)}</button>
          <button type="button" className="secondary-button" disabled={busy} onClick={() => remove(selected)}>
            {t(deletion === selected.id ? 'phaseConfirmDelete' : 'phaseDeleteWorkspace', language)}
          </button>
        </>}
      </div>
      <div className="phase-actions">
        <button type="button" className="secondary-button" disabled={busy} onClick={() => chooseForm('copy', activeTheme)}>
          {t('phaseCopyCurrent', language)}
        </button>
        {shareAvailable && <button type="button" className="secondary-button" onClick={() => {
          setShareSaved(false)
          setImporting(true)
        }}><Link2 size={16} aria-hidden="true" /> {t('shareImport', language)}</button>}
      </div>
      {deletion === selected.id && <p role="status">{t('phaseWorkspaceWarning', language)}</p>}
      {form && <ThemeDetailsDialog {...{ form, setForm, language, library, workspaceName, busy, designs }}
        error={error} onSave={save} onClose={() => { setForm(null); setError(null) }} />}
      {((!form && error) || library.error) && <p className="error-message" role="alert">{t(error || library.error, language)}</p>}
    </section>

    {records.length ? <div className="phase-theme-list">
      {records.map((theme) => {
        const submitted = ownSubmissions.find(({ source }) => source === theme.id)
        const builtInImages = syncableTheme(designs.get(theme.id) ?? theme)
        return <article key={theme.id} className="studio-panel phase-panel">
        <div aria-hidden="true">
          <ThemeScene theme={theme} background={(designs.get(theme.id) ?? theme).background} overrides={themePalette(theme)}
            className="phase-theme-preview" language={language} still />
        </div>
        <h2>{localized(theme.names, language)}</h2>
        {active.themeId === theme.id && <p className="studio-muted">{t('active', language)}</p>}
        {!builtInImages && <p className="studio-muted">{t('cloudUploadTheme', language)}</p>}
        {library.drafts.has(theme.id) && <p className="studio-muted">{t('phaseDraftSaved', language)}</p>}
        <div className="phase-actions">
          <button type="button" className="primary-button" onClick={() => onEditor(theme.id)}>
            <Sparkle size={16} aria-hidden="true" /> {t('editTheme', language)}
          </button>
          <button type="button" className="secondary-button" onClick={() => onPreview(theme, records)}>{t('preview', language)}</button>
          {shareAvailable && <button type="button" className="secondary-button" onClick={() => setSharing(theme)}>
            <Share2 size={16} aria-hidden="true" /> {t('shareTheme', language)}
          </button>}
          <button type="button" className="secondary-button" disabled={busy} onClick={() => run(async () => {
            if (await applyTheme(theme.id, themePalette(theme),
              { keepBackground: true })) navigate('tab')
            else throw new Error('apply failed')
          })}>{t('apply', language)}</button>
        </div>
        {communityAvailable && (builtInImages || submitted) && <div className="community-submission-status">
          {submitted && <p role="status"><span className="chip" data-status={submitted.status}>{t(communityStatusKey[submitted.status], language)}</span>
            {submitted.reason && <span className="community-submission-reason">{submitted.reason}</span>}</p>}
          {builtInImages && (!submitted || submitted.status === 'rejected') && <button type="button" className="secondary-button"
            onClick={() => setSubmission(theme)}><Send size={15} aria-hidden="true" /> {t('communitySubmit', language)}</button>}
        </div>}
        <details className="theme-more-actions">
          <summary>{t('themeMoreActions', language)}</summary>
          <div className="phase-actions">
            <button type="button" className="secondary-button" disabled={busy}
              onClick={() => chooseForm('copy', theme)}>{t('phaseDuplicate', language)}</button>
            {library.drafts.has(theme.id) && <button type="button" className="secondary-button" disabled={busy} onClick={() => {
              if (deletion === 'draft:' + theme.id) void run(async () => { await discardThemeDrafts(theme.id); setDeletion(null) })
              else setDeletion('draft:' + theme.id)
            }}>{t(deletion === 'draft:' + theme.id ? 'phaseConfirmDelete' : 'phaseDiscardDrafts', language)}</button>}
            <button type="button" className="secondary-button" disabled={busy} onClick={() => run(async () => {
              const file = await createTransfer(theme.id, localized(theme.names, language),
                themePalette(theme))
              download(file, 'newtab-studio-theme.json')
            })}>{t('phaseExportTheme', language)}</button>
            {isCustomThemeId(theme.id) && <>
              <button type="button" className="secondary-button" disabled={busy}
                onClick={() => chooseForm('rename', theme)}>{t('phaseEditTheme', language)}</button>
              <button type="button" className="secondary-button" disabled={busy}
                onClick={() => remove(theme)}>{t(deletion === theme.id ? 'phaseConfirmDelete' : 'phaseDeleteTheme', language)}</button>
            </>}
          </div>
        </details>
        {deletion === theme.id && <p role="status">{t('phaseThemeWarning', language)}</p>}
        {deletion === 'draft:' + theme.id && <p role="status">{t('phaseDraftWarning', language)}</p>}
      </article>})}
    </div> : <p className="studio-muted">{t(query?.trim() ? 'empty' : 'phaseThemesEmpty', language)}</p>}
    {shareSaved && <p role="status">{t('shareSaved', language)}</p>}
    {sharing && <ShareThemeDialog theme={sharing} supported={syncableTheme(designs.get(sharing.id) ?? sharing)}
      overrides={themePalette(sharing)} language={language}
      onClose={() => setSharing(null)} openSettings={() => { setSharing(null); navigate('settings') }} />}
    {submission && <CommunitySubmission theme={submission} overrides={themePalette(submission)} language={language}
      onClose={() => setSubmission(null)} openSettings={() => { setSubmission(null); navigate('settings') }}
      onSubmitted={(item) => {
        setSubmissions((current) => ({ email, items: [item, ...(current?.email === email ? current.items : [])
          .filter(({ source }) => source !== item.source)] }))
        setSubmission(null)
      }} />}
    {importing && <ImportShareDialog initialToken={initialShareToken} language={language} onClose={closeImport}
      onSaved={() => { closeImport(); setWorkspace(defaultWorkspaceId); setShareSaved(true) }} onApply={async (copy) => {
        if (!await applyTheme(copy.id, copy.overrides, { keepBackground: true })) return false
        closeImport()
        navigate('tab')
        return true
      }} />}
  </div>
}

export function StudioSettings({ preferences, library, activeTheme }) {
  const { language, introSeen, dismissIntro, setLanguage, focusMode, setFocusMode, performanceMode, setPerformanceMode } = preferences
  const [showGuide, setShowGuide] = useState(!introSeen)
  const localThemes = [
    ...library.custom,
    ...library.saved.map((theme) => ({ ...theme, names: themesById.get(theme.id)?.names })),
  ].filter((theme) => !syncableTheme(theme))
  return <main id="main" tabIndex={-1} className="content-width background-studio phase-studio">
    <header className="studio-heading"><h1>{t('phaseSettings', language)}</h1></header>
    <section className="studio-panel phase-panel">
      {showGuide ? <>
        <h2>{t('phaseGuide', language)}</h2>
        <ol className="phase-guide">
          {['phaseGuideGallery', 'phaseGuideWidgets', 'phaseGuideBackup'].map((key) => <li key={key}>{t(key, language)}</li>)}
        </ol>
        <button type="button" className="secondary-button" onClick={async () => {
          if (await dismissIntro()) setShowGuide(false)
        }}>{t('phaseDismissGuide', language)}</button>
      </> : <button type="button" className="secondary-button" onClick={() => setShowGuide(true)}>{t('phaseGuide', language)}</button>}
    </section>
    <section className="studio-panel phase-panel">
      <label className="text-field">{t('phaseLanguage', language)}
        <select value={language} onChange={(event) => setLanguage(event.target.value)}>
          <option value="en">English</option><option value="vi">Tiếng Việt</option>
        </select>
      </label>
      <label className="text-checkbox"><input type="checkbox" checked={focusMode}
        onChange={(event) => setFocusMode(event.target.checked)} />{t('focusMode', language)}</label>
      <label className="text-checkbox"><input type="checkbox" checked={performanceMode}
        onChange={(event) => setPerformanceMode(event.target.checked)} />{t('performanceMode', language)}</label>
    </section>
    <ThemeScheduleSettings preferences={preferences} customThemes={library.custom} />
    <CloudSyncPanel language={language} localThemes={localThemes} activeTheme={activeTheme}
      temporary={preferences.schedule.mode !== 'off'} />
    <TransferPanel language={language} />
  </main>
}
