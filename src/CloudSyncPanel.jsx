import { Cloud, RefreshCw } from 'lucide-react'
import { cloudAvailable } from './cloudAuth.js'
import { chooseCloudVersion, disableCloudSync, enableCloudSync, signInMango, signOutMango, syncCloudNow, useCloudSync } from './cloudSync.js'
import { t } from './i18n.js'
import { localized, themesById } from './themeCatalog.js'

function CloudThemeDesigns({ items, label, description, language }) {
  const names = items.map(({ id, name }) => ({
    id, name: name || localized(themesById.get(id)?.names ?? [id, id], language),
  })).sort((left, right) => left.name.localeCompare(right.name, language))
  return <details>
    <summary>{t(label, language)} ({names.length})</summary>
    <p className="studio-muted">{t(description, language)}</p>
    {names.length > 0 && <ul className="phase-guide">
      {names.map(({ id, name }) => <li key={id}>{name}</li>)}
    </ul>}
  </details>
}

export function CloudSyncPanel({ language, localThemes, activeTheme, temporary }) {
  const { email, syncEnabled, syncedAt, syncedThemeId, themeDesigns, conflicts, busy, error } = useCloudSync()
  if (!cloudAvailable()) return null
  const localOnly = localThemes.some(({ id }) => id === activeTheme.id)
  const themeStatus = localOnly ? 'cloudOnlyOnDevice'
    : temporary ? 'cloudTemporaryTheme'
      : syncedThemeId === activeTheme.id ? 'cloudThemeConfirmed' : 'cloudThemeEligible'
  return <section className="studio-panel phase-panel" aria-labelledby="cloud-sync-title">
    <h2 id="cloud-sync-title">{t('cloudSync', language)}</h2>
    <p className="studio-muted">{t('cloudSyncSummary', language)}</p>
    {email !== null ? <>
      <p>{email}</p>
      <p className="studio-muted" role="status">{t(syncEnabled ? 'cloudSyncEnabled' : 'cloudSyncDisabled', language)}</p>
      <div className="phase-actions">
        {syncEnabled ? <>
          <button type="button" className="secondary-button" disabled={busy} onClick={syncCloudNow}>
            <RefreshCw size={16} aria-hidden="true" /> {t('cloudSyncNow', language)}
          </button>
          <button type="button" className="secondary-button" disabled={busy} onClick={disableCloudSync}>
            {t('cloudDisableSync', language)}
          </button>
        </> : <button type="button" className="primary-button" disabled={busy} onClick={enableCloudSync}>
          <Cloud size={17} aria-hidden="true" /> {t('cloudEnableSync', language)}
        </button>}
        <button type="button" className="secondary-button" disabled={busy} onClick={signOutMango}>
          {t('cloudSignOut', language)}
        </button>
      </div>
    </> : <button type="button" className="secondary-button" disabled={busy} onClick={signInMango}>
      {t('proWallpaperSignIn', language)}
    </button>}
    <p className="cloud-current-theme">
      {t('cloudCurrentTheme', language)} <strong>{localized(activeTheme.names, language)}</strong> · {t(themeStatus, language)}
    </p>
    {localThemes.length > 0 && <details>
      <summary>{t('cloudLocalThemeList', language)} ({localThemes.length})</summary>
      <p className="studio-muted">{t('cloudLocalThemeListHelp', language)}</p>
      <ul className="phase-guide">
        {localThemes.map(({ id, names }) => <li key={id}>{names ? localized(names, language) : id}</li>)}
      </ul>
    </details>}
    {syncEnabled && <>
      {syncedAt > 0 && <p className="studio-muted" role="status">
        {t('cloudLastSync', language)} {new Date(syncedAt).toLocaleString(language === 'vi' ? 'vi-VN' : 'en-US')}
      </p>}
      <CloudThemeDesigns items={themeDesigns.synced} label="cloudSyncedDesigns"
        description={themeDesigns.synced.length ? 'cloudSyncedDesignsHelp' : 'cloudSyncedDesignsEmpty'} language={language} />
      {themeDesigns.pending.length > 0 && <CloudThemeDesigns items={themeDesigns.pending} label="cloudPendingDesigns"
        description="cloudPendingDesignsHelp" language={language} />}
      {conflicts.length > 0 && <>
        <h3>{t('cloudConflicts', language)}</h3>
        <ul className="phase-guide">
          {conflicts.map(({ key, title, note }) => (
            <li key={key}>
              {t(key === 'selection' || key.startsWith('theme:') ? 'cloudTheme' : key.startsWith('notes:') ? 'widget_notes' : 'widget_links', language)}
              {title && ' · ' + title}
              {note !== undefined && <details>
                <summary>{t('cloudPreviewNote', language)}</summary>
                <p className="cloud-note-preview">{note || t('cloudEmptyNote', language)}</p>
              </details>}
              <div className="phase-actions">
                <button type="button" className="secondary-button" disabled={busy} onClick={() => chooseCloudVersion(key, false)}>
                  {t('cloudKeepLocal', language)}
                </button>
                <button type="button" className="secondary-button" disabled={busy} onClick={() => chooseCloudVersion(key, true)}>
                  {t('cloudKeepRemote', language)}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </>}
    </>}
    <details>
      <summary>{t('cloudScope', language)}</summary>
      <ul className="phase-guide">
        <li>{t('cloudScopeThemes', language)}</li>
        <li>{t('cloudScopeContent', language)}</li>
        <li>{t('cloudScopeLocal', language)}</li>
      </ul>
    </details>
    {busy && <p className="studio-muted" role="status">{t('cloudWorking', language)}</p>}
    {error && <p className="error-message" role="alert">{t(error, language)}</p>}
  </section>
}
