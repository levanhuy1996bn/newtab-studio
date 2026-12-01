import { useId, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { NewTab } from './NewTab.jsx'
import { t } from './i18n.js'

export function NewTabPreview({ theme, active, language, motion, focusMode, performanceMode, sample, onClose }) {
  const dialog = useRef(null)
  const title = useId()

  useLayoutEffect(() => {
    const element = dialog.current
    const trigger = document.activeElement
    element.showModal()
    return () => {
      element.close()
      if (trigger?.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [])

  return createPortal(
    <dialog ref={dialog} className="immersive-tab new-tab-preview" aria-labelledby={title}
      data-performance={performanceMode || undefined}
      onCancel={(event) => {
        event.preventDefault()
        event.stopPropagation()
        onClose()
      }}>
      <div className="new-tab-preview-controls">
        <h2 id={title}>{t('newTabPreviewTitle', language)}</h2>
        <button type="button" autoFocus onClick={onClose}>
          <X size={17} aria-hidden="true" /> {t('newTabPreviewExit', language)} <kbd aria-hidden="true">Esc</kbd>
        </button>
      </div>
      <NewTab {...{ theme, active, language, motion, focusMode, sample }} preview />
    </dialog>, document.body,
  )
}
