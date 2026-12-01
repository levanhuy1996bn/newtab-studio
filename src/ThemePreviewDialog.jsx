import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import { categories, filterThemes, localized, themes } from './themeCatalog.js'
import { t } from './i18n.js'
import { ThemeScene } from './ThemeScene.jsx'

export function ThemePreviewDialog({ theme, sequence, index, language, customThemes, allowShare, onClose, onSelect, children }) {
  const dialog = useRef(null)
  const search = useRef(null)
  const trigger = useRef(null)
  const input = useRef(null)
  const results = useRef(null)
  const [saving, setSaving] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [shareSlot, setShareSlot] = useState(null)
  // A search result outside the filter sits just after the last browsed theme.
  const previous = sequence[sequence[index]?.id === theme.id ? index - 1 : index]
  const next = sequence[index + 1]
  const matches = searchOpen ? filterThemes({ query }, [...themes, ...customThemes]) : []

  useEffect(() => {
    const element = dialog.current
    const previousFocus = document.activeElement
    element.showModal()
    return () => {
      element.close()
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [])

  useEffect(() => {
    if (!searchOpen) return
    input.current.focus()
    function closeOutside(event) {
      if (!search.current?.contains(event.target)) setSearchOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [searchOpen])

  function closeSearch() {
    setSearchOpen(false)
    trigger.current.focus()
  }

  function select(theme) {
    onSelect(theme)
    dialog.current.scrollTop = 0
  }

  function chooseResult(theme) {
    select(theme)
    closeSearch()
  }

  function handleSearchKeys(event) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Escape') {
      event.preventDefault()
      closeSearch()
      return
    }
    const buttons = Array.from(results.current?.querySelectorAll('button') ?? [])
    const position = buttons.indexOf(event.target)
    if (event.target === input.current && event.key === 'Enter' && matches.length) {
      event.preventDefault()
      chooseResult(matches[0])
    } else if (event.key === 'ArrowDown' && buttons[position + 1]) {
      event.preventDefault()
      buttons[position + 1].focus()
    } else if (event.key === 'ArrowUp' && position >= 0) {
      event.preventDefault()
      const target = buttons[position - 1] ?? input.current
      target.focus()
    }
  }

  return <dialog ref={dialog} className="theme-dialog" aria-labelledby="preview-title"
    onCancel={(event) => {
      event.preventDefault()
      if (searchOpen) closeSearch()
      else if (!saving) onClose()
    }}>
    <div className="dialog-heading">
      <div className="dialog-title">
        <span className="card-category">{localized(categories[theme.category], language)}</span>
        <h2 id="preview-title" aria-live="polite">{localized(theme.names, language)}</h2>
      </div>
      <div className="preview-navigation" role="group" aria-label={t('previewNavigation', language)}>
        <button type="button" className="preview-nav-button" aria-disabled={!previous || saving}
          onClick={() => { if (previous && !saving) select(previous) }}>
          <ChevronLeft size={16} aria-hidden="true" /> {t('previewPrevious', language)}
        </button>
        <button type="button" className="preview-nav-button" aria-disabled={!next || saving}
          onClick={() => { if (next && !saving) select(next) }}>
          {t('previewNext', language)} <ChevronRight size={16} aria-hidden="true" />
        </button>
        <div ref={search} className="preview-search">
          <button ref={trigger} type="button" className="preview-nav-button preview-search-toggle"
            aria-expanded={searchOpen} aria-controls={searchOpen ? 'preview-theme-search' : undefined}
            disabled={saving} onClick={() => {
              if (searchOpen) closeSearch()
              else { setQuery(''); setSearchOpen(true) }
            }}>
            <Search size={16} aria-hidden="true" /> {t('search', language)}
          </button>
          {searchOpen && <div id="preview-theme-search" className="preview-search-panel" role="search"
            aria-label={t('search', language)} onKeyDown={handleSearchKeys}>
            <label className="search-field">
              <Search size={16} aria-hidden="true" />
              <input ref={input} type="search" aria-label={t('search', language)}
                placeholder={t('searchPlaceholder', language)} value={query}
                onChange={(event) => { setQuery(event.target.value); results.current?.scrollTo(0, 0) }} />
            </label>
            {matches.length ? <ul ref={results} className="preview-search-results">
              {matches.map((result) => <li key={result.id}>
                <button type="button" className="preview-search-result" onClick={() => chooseResult(result)}
                  aria-current={result.id === theme.id ? 'true' : undefined}>
                  <span aria-hidden="true">
                    <ThemeScene theme={result} background={result.background} overrides={result.overrides}
                      className="preview-result-thumbnail" still />
                  </span>
                  <span>{localized(result.names, language)}</span>
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </li>)}
            </ul> : <p className="preview-search-empty" role="status">{t('previewSearchEmpty', language)}</p>}
          </div>}
        </div>
        {allowShare && <span ref={setShareSlot} />}
      </div>
      <button type="button" className="icon-button close-button" aria-label={t('close', language)}
        disabled={saving} onClick={onClose}>
        <X size={21} aria-hidden="true" />
      </button>
    </div>
    {children({ saving, setSaving, close: onClose, shareSlot })}
  </dialog>
}
