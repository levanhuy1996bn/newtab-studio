import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown, Link2, Pencil, Plus, Settings2, Trash2, X } from 'lucide-react'
import { t } from './i18n.js'
import { historyShortcuts, readShortcut, shortcutGroupLimit, shortcutGroupName, shortcutGroupNameLimit,
  shortcutLimit, shortcutSources } from './widgetModel.js'
import { bundledShortcutIcon } from './shortcutCatalog.js'

const historyAccess = { permissions: ['history'] }
const iconAccess = { permissions: ['favicon'] }
const historyWindow = 90 * 24 * 60 * 60 * 1000

function useHistoryShortcuts(source) {
  const [result, setResult] = useState(null)

  useEffect(() => {
    setResult(null)
    if (source === 'manual') return
    const permissions = globalThis.chrome?.permissions
    let alive = true
    let revision = 0
    let historyApi
    function unsubscribeHistory() {
      historyApi?.onVisited.removeListener(refresh)
      historyApi?.onVisitRemoved.removeListener(refresh)
      historyApi = null
    }
    async function refresh() {
      const current = ++revision
      try {
        const granted = await permissions?.contains(historyAccess)
        if (!alive || revision !== current) return
        if (!granted || !globalThis.chrome?.history) {
          unsubscribeHistory()
          setResult({ source, message: 'shortcutsHistoryPermission' })
          return
        }
        if (!historyApi) {
          historyApi = chrome.history
          historyApi.onVisited.addListener(refresh)
          historyApi.onVisitRemoved.addListener(refresh)
        }
        const recent = source === 'recent'
        const items = await historyApi.search({ text: '', startTime: recent ? 0 : Date.now() - historyWindow,
          maxResults: recent ? 100 : 1000 })
        if (!alive || revision !== current) return
        const links = historyShortcuts(items, source)
        setResult({ source, links, message: links.length ? null : 'shortcutsHistoryEmpty' })
      } catch {
        if (alive && revision === current) setResult({ source, message: 'shortcutsHistoryError' })
      }
    }
    function changed(change) {
      if (!change.permissions?.includes('history')) return
      unsubscribeHistory()
      setResult(null)
      void refresh()
    }
    permissions?.onAdded.addListener(changed)
    permissions?.onRemoved.addListener(changed)
    void refresh()
    return () => {
      alive = false
      unsubscribeHistory()
      permissions?.onAdded.removeListener(changed)
      permissions?.onRemoved.removeListener(changed)
    }
  }, [source])

  return result?.source === source ? result : null
}

function useShortcutIcons(live) {
  const permissions = live && globalThis.chrome?.runtime?.id ? chrome.permissions : null
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    if (!permissions) return
    let active = true
    let revision = 0
    async function refresh() {
      const current = ++revision
      const granted = await permissions.contains(iconAccess).catch(() => false)
      if (active && current === revision) setEnabled(granted)
    }
    function changed(change) {
      if (change.permissions?.includes('favicon')) void refresh()
    }
    permissions.onAdded.addListener(changed)
    permissions.onRemoved.addListener(changed)
    void refresh()
    return () => {
      active = false
      permissions.onAdded.removeListener(changed)
      permissions.onRemoved.removeListener(changed)
    }
  }, [permissions])
  return { available: Boolean(permissions), enabled, request: async () => {
    const granted = await permissions?.request(iconAccess)
    if (granted) setEnabled(true)
    return granted
  } }
}

function ShortcutMark({ url, chromeIcons }) {
  const [failed, setFailed] = useState(null)
  const host = new URL(url).hostname.replace(/^www\./, '')
  const letter = [...host][0]?.toUpperCase()
  const hue = [...host].reduce((sum, char) => (sum * 31 + char.codePointAt(0)) % 360, 0)
  let image = bundledShortcutIcon(url)
  if (!image && chromeIcons) {
    const favicon = new URL(chrome.runtime.getURL('_favicon/'))
    favicon.searchParams.set('pageUrl', url)
    favicon.searchParams.set('size', '32')
    image = favicon.href
  }
  if (image && image !== failed) return <span className="shortcut-mark shortcut-mark-image" aria-hidden="true">
    <img src={image} alt="" draggable={false} onError={() => setFailed(image)} />
  </span>
  return <span className="shortcut-mark" style={{ '--shortcut-hue': hue }} aria-hidden="true">
    {letter || <Link2 size={16} />}
  </span>
}

function groupLinks(value, defaults, groupId) {
  return groupId ? value?.groups?.find(({ id }) => id === groupId)?.links : value?.links ?? defaults
}

function updateGroupLinks(value, groupId, links) {
  return groupId
    ? { ...value, groups: value.groups.map((group) => group.id === groupId ? { ...group, links } : group) }
    : { ...value, links }
}

function ShortcutGroupMenu({ id, anchor, groups, activeGroupId, language, onSelect, onAdd, onClose }) {
  const menu = useRef(null)
  useLayoutEffect(() => {
    const panel = menu.current
    function position() {
      const rect = anchor.getBoundingClientRect()
      const width = panel.offsetWidth
      const below = Math.max(0, window.innerHeight - rect.bottom - 14)
      const above = Math.max(0, rect.top - 14)
      const opensUp = panel.scrollHeight + 2 > below && above > below
      panel.style.left = Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8)) + 'px'
      panel.style.maxHeight = (opensUp ? above : below) + 'px'
      panel.style.top = (opensUp ? rect.top - panel.offsetHeight - 6 : rect.bottom + 6) + 'px'
    }
    function dismiss(event) {
      if (!panel.contains(event.target) && !anchor.contains(event.target)) onClose()
    }
    function escape(event) {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      onClose()
      anchor.focus()
    }
    position()
    panel.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true })
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', escape, true)
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position, true)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', escape, true)
      window.removeEventListener('resize', position)
      window.removeEventListener('scroll', position, true)
    }
  }, [anchor, onClose])

  return createPortal(<div ref={menu} id={id} role="group" aria-label={t('shortcutGroups', language)}
    className="shortcut-group-menu">
    {groups.map(({ id, name }) => <button type="button" key={id ? 'group:' + id : 'default'}
      aria-pressed={id === activeGroupId} onClick={() => onSelect(id)}>
      <span>{name}</span>{id === activeGroupId && <Check size={15} aria-hidden="true" />}
    </button>)}
    <button className="shortcut-group-add" type="button" onClick={onAdd}>
      <Plus size={16} aria-hidden="true" />{t('shortcutGroupAdd', language)}
    </button>
  </div>, document.body)
}

function ShortcutEditor({ section, groupId, links, source, language, mutate, config, error, onClose, onAddGroup, icons }) {
  const dialog = useRef(null)
  const heading = useId()
  const [form, setForm] = useState(section === 'add' ? { url: '', label: '' } : null)
  const [groupName, setGroupName] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  const historyAvailable = Boolean(globalThis.chrome?.permissions && globalThis.chrome?.runtime?.id)

  useEffect(() => {
    const modal = dialog.current
    modal.showModal()
    return () => { if (modal.open) modal.close() }
  }, [])

  async function setSource(next) {
    setSaving(true)
    setMessage(null)
    try {
      // The permission request must start in the user's click handler.
      if (next !== 'manual' && !await chrome.permissions.request(historyAccess)) {
        setMessage('shortcutsHistoryPermission')
        return
      }
      if (await mutate((current) => ({ ...current, source: next }))) onClose()
    } catch {
      setMessage('shortcutsHistoryError')
    } finally {
      setSaving(false)
    }
  }

  async function saveShortcut(event) {
    event.preventDefault()
    if (saving) return
    const raw = form.url.trim()
    const url = /^[a-z][a-z\d+.-]*:/i.test(raw) ? raw : 'https://' + raw
    const link = readShortcut({ ...form, url })
    if (!link) {
      setMessage('shortcutsInvalid')
      return
    }
    setSaving(true)
    setMessage(null)
    let issue = null
    const saved = await mutate((current) => {
      const stored = groupLinks(current, config.links, groupId)
      if (!stored) {
        issue = 'shortcutGroupMissing'
        return current
      }
      if (stored.some(({ url }) => url === link.url && url !== form.original)) {
        issue = 'shortcutsDuplicate'
        return current
      }
      if (form.original && !stored.some(({ url }) => url === form.original)) {
        issue = 'shortcutsMissing'
        return current
      }
      if (!form.original && stored.length >= shortcutLimit) {
        issue = 'shortcutsFull'
        return current
      }
      const links = form.original
        ? stored.map((item) => item.url === form.original ? link : item)
        : [...stored, link]
      return updateGroupLinks(current, groupId, links)
    })
    setSaving(false)
    if (issue) setMessage(issue)
    else if (saved) onClose()
  }

  async function saveGroup(event) {
    event.preventDefault()
    if (saving) return
    const name = shortcutGroupName(groupName)
    if (!name) return
    setSaving(true)
    setMessage(null)
    let issue = null
    const id = crypto.randomUUID()
    const saved = await mutate((current) => {
      const groups = current.groups ?? []
      const key = name.toLowerCase()
      if (['en', 'vi'].some((locale) => t('shortcutGroupDefault', locale).toLowerCase() === key) ||
        groups.some((group) => group.name.toLowerCase() === key)) {
        issue = 'shortcutGroupDuplicate'
        return current
      }
      if (groups.length >= shortcutGroupLimit) {
        issue = 'shortcutGroupFull'
        return current
      }
      return { ...current, source: 'manual', activeGroupId: id, groups: [...groups, { id, name, links: [] }] }
    })
    setSaving(false)
    if (issue) setMessage(issue)
    else if (saved) onClose()
  }

  async function remove(url) {
    setSaving(true)
    setMessage(null)
    await mutate((current) => {
      const stored = groupLinks(current, config.links, groupId)
      return stored ? updateGroupLinks(current, groupId, stored.filter((link) => link.url !== url)) : current
    })
    setSaving(false)
  }

  async function activateIcons() {
    setSaving(true)
    setMessage(null)
    try {
      if (!await icons.request()) setMessage('shortcutsIconsPermission')
    } catch {
      setMessage('shortcutsIconsPermission')
    } finally {
      setSaving(false)
    }
  }

  return <dialog ref={dialog} className="shortcut-dialog" aria-labelledby={heading} onCancel={(event) => {
    event.preventDefault()
    if (!saving) onClose()
  }}>
    <header>
      <h2 id={heading}>{t(section === 'group' ? 'shortcutGroupAdd' :
        form ? form.original ? 'shortcutsEdit' : 'shortcutsAdd' : 'shortcutsSettings', language)}</h2>
      <button type="button" disabled={saving} onClick={onClose}
        aria-label={t(section === 'group' ? 'shortcutGroupClose' : 'cancel', language)}>
        <X size={19} aria-hidden="true" />
      </button>
    </header>
    {section === 'group' ? <form className="shortcut-form" onSubmit={saveGroup}>
      <label>{t('shortcutGroupName', language)}
        <input value={groupName} maxLength={shortcutGroupNameLimit} required autoFocus
          onChange={(event) => setGroupName(event.target.value)} />
      </label>
      <div className="shortcut-dialog-actions">
        <button type="button" className="secondary-button" disabled={saving} onClick={onClose}>{t('cancel', language)}</button>
        <button className="primary-button" disabled={saving || !groupName.trim()}>{t('shortcutGroupCreate', language)}</button>
      </div>
    </form> : form ? <form className="shortcut-form" onSubmit={saveShortcut}>
      <label>{t('widgetLinkLabel', language)}
        <input value={form.label} maxLength={40} autoFocus onChange={(event) => setForm({ ...form, label: event.target.value })} />
      </label>
      <label>{t('widgetLinkAddress', language)}
        <input inputMode="url" value={form.url} required maxLength={2048} placeholder="https://example.com"
          onChange={(event) => setForm({ ...form, url: event.target.value })} />
      </label>
      <button className="primary-button" disabled={saving}>{t('widgetSaveTab', language)}</button>
    </form> : <>
      <div className="shortcut-sources" role="group" aria-label={t('shortcutsSource', language)}>
        {shortcutSources.map((mode) => <button type="button" key={mode} aria-pressed={mode === source}
          disabled={saving || (mode !== 'manual' && !historyAvailable)} onClick={() => setSource(mode)}>
          {t('shortcuts_' + mode, language)}
        </button>)}
      </div>
      <p className="shortcut-hint">{t(historyAvailable ? 'shortcutsHistoryHint' : 'shortcutsChromeOnly', language)}</p>
      {icons.available && <div className="shortcut-icon-settings">
        {!icons.enabled && <button className="secondary-button" type="button" disabled={saving}
          onClick={activateIcons}>{t('shortcutsEnableIcons', language)}</button>}
        <p className="shortcut-hint">{t('shortcutsIconsHint', language)}</p>
      </div>}
      <ul className="shortcut-manage">
        {links.map((link) => <li key={link.url}>
          <span>{link.label}</span>
          <button type="button" disabled={saving} aria-label={t('shortcutsEdit', language) + ' · ' + link.label}
            onClick={() => { setMessage(null); setForm({ ...link, original: link.url }) }}><Pencil size={15} aria-hidden="true" /></button>
          <button type="button" disabled={saving} aria-label={t('shortcutsRemove', language) + ' · ' + link.label}
            onClick={() => remove(link.url)}><Trash2 size={15} aria-hidden="true" /></button>
        </li>)}
      </ul>
      <div className="shortcut-dialog-actions">
        <button type="button" className="secondary-button" disabled={saving || links.length >= shortcutLimit}
          onClick={() => { setMessage(null); setForm({ url: '', label: '' }) }}>{t('shortcutsAdd', language)}</button>
        <button type="button" className="secondary-button" disabled={saving} onClick={onAddGroup}>
          <Plus size={16} aria-hidden="true" />{t('shortcutGroupAdd', language)}
        </button>
      </div>
    </>}
    {(message || error) && <p role="alert" className="shortcut-message">{t(message || error, language)}</p>}
  </dialog>
}

export function Shortcuts({ config, language, live, personal }) {
  const { value, mutate, error } = personal
  const [editing, setEditing] = useState(null)
  const [groupMenu, setGroupMenu] = useState(null)
  const closeGroupMenu = useCallback(() => setGroupMenu(null), [])
  const opener = useRef(null)
  const groupButton = useRef(null)
  const menuId = useId()
  const icons = useShortcutIcons(live)
  const source = value?.source ?? 'manual'
  const activeGroupId = value?.activeGroupId
  const groups = value?.groups ?? []
  const activeName = groups.find(({ id }) => id === activeGroupId)?.name ?? t('shortcutGroupDefault', language)
  const manual = groupLinks(value, config.links, activeGroupId) ?? []
  const history = useHistoryShortcuts(live ? source : 'manual')
  const links = source === 'manual' ? manual : history?.links ?? []
  function open(section, trigger) {
    if (trigger) opener.current = trigger
    setEditing({ section, groupId: activeGroupId })
  }
  function close() {
    setEditing(null)
    requestAnimationFrame(() => opener.current?.focus())
  }
  function selectGroup(groupId) {
    closeGroupMenu()
    groupButton.current?.focus()
    if (groupId !== activeGroupId) void mutate((current) => ({ ...current, activeGroupId: groupId }))
  }

  return <>
    <div className="shortcut-heading">
      <h3>{config.title || t('widget_links', language)}</h3>
      {live && source === 'manual' && groups.length > 0 && <button type="button" ref={groupButton}
        className="shortcut-group-trigger" aria-label={t('shortcutGroups', language) + ' · ' + activeName}
        aria-expanded={Boolean(groupMenu)} aria-controls={groupMenu ? menuId : undefined} title={activeName}
        onClick={(event) => setGroupMenu(groupMenu ? null : event.currentTarget)}>
        <span>{activeName}</span><ChevronDown size={15} aria-hidden="true" />
      </button>}
    </div>
    {live && source === 'manual' && groups.length > 0 && groupMenu &&
      <ShortcutGroupMenu id={menuId} anchor={groupMenu}
        groups={[{ name: t('shortcutGroupDefault', language) }, ...groups]} {...{ activeGroupId, language }}
        onSelect={selectGroup} onClose={closeGroupMenu}
        onAdd={() => { closeGroupMenu(); open('group', groupButton.current) }} />}
    <div className="shortcut-strip">
      <ul className="shortcut-tiles" aria-label={t('shortcuts_' + source, language)}>
        {links.map(({ url, label }, index) => {
          const content = <><ShortcutMark url={url} chromeIcons={icons.enabled} /><span className="shortcut-label">{label}</span></>
          return <li key={url + index}>{live
            ? <a className="shortcut-tile" href={url} title={label} target="_blank" rel="noopener noreferrer">{content}</a>
            : <span className="shortcut-tile">{content}</span>}
          </li>
        })}
        {source === 'manual' && manual.length < shortcutLimit && <li>
          <button className="shortcut-tile" type="button" disabled={!live || !value} onClick={(event) => open('add', event.currentTarget)}>
            <span className="shortcut-mark shortcut-add" aria-hidden="true"><Plus size={17} /></span>
            <span className="shortcut-label">{t('shortcutsAdd', language)}</span>
          </button>
        </li>}
      </ul>
      {live && <button type="button" className="shortcut-settings" disabled={!value}
        title={t('shortcutsSettings', language)} aria-label={t('shortcutsSettings', language)}
        onClick={(event) => open('settings', event.currentTarget)}><Settings2 size={15} aria-hidden="true" /></button>}
    </div>
    {live && source !== 'manual' && (!history || history.message) &&
      <p role="status" className="widget-muted">{t(history?.message ?? 'widgetLoading', language)}</p>}
    {live && error && !editing && <p className="widget-error" role="alert">{t(error, language)}</p>}
    {editing && createPortal(<ShortcutEditor key={editing.section} {...editing}
      links={groupLinks(value, config.links, editing.groupId) ?? []} {...{ source, language, mutate, config, error, icons }}
      onClose={close} onAddGroup={() => open('group')} />, document.body)}
  </>
}
