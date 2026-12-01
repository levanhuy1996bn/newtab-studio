import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { t } from './i18n.js'
import { communityDescriptionLimit, communityStatusKey, reviewStatuses } from './communityApi.js'
import { CommunityReviewPreview, PageActions, Thumbnail, usePages } from './CommunityViews.jsx'

export function CommunityReviewQueue({ language, api, initialStatus = 'pending' }) {
  const [status, setStatus] = useState(initialStatus)
  const [revision, setRevision] = useState(0)
  const [locked, setLocked] = useState(false)
  return <div className="community-review">
    <ReviewQueue key={status + revision} {...{ language, status, locked, setLocked, api }} onRefresh={() => setRevision((value) => value + 1)}>
      <div className="theme-section-tabs community-review-filters" role="group" aria-label={t('communityAdmin', language)}>
        {reviewStatuses.map((value) => <button type="button" key={value} disabled={locked}
          aria-pressed={status === value} onClick={() => setStatus(value)}>{t(communityStatusKey[value], language)}</button>)}
      </div>
    </ReviewQueue>
  </div>
}

function ReviewQueue({ language, status, locked, setLocked, onRefresh, children, api }) {
  const page = usePages(api.list, status)
  const [selected, setSelected] = useState(undefined)
  const [notice, setNotice] = useState(null)
  const list = useRef(null)
  const id = selected === undefined ? page.items[0]?.id : selected

  function onDecided(id, decision) {
    page.removeWhere((item) => item.id === id)
    setSelected(null)
    setNotice(decision === 'approved' ? 'communityReviewPublished'
      : status === 'approved' ? 'communityReviewUnpublished' : 'communityReviewRejected')
  }

  useLayoutEffect(() => {
    if (notice && selected === null) list.current?.focus()
  }, [notice, selected])

  return <>
    {children}
    <section className="studio-panel community-review-list" ref={list} tabIndex={-1}>
      {notice && <p className="community-review-notice" role="status">{t(notice, language)}</p>}
      {page.items.map((item) => <button type="button" className="community-review-card" key={item.id}
        aria-pressed={id === item.id} disabled={locked} onClick={() => {
          setSelected(item.id)
          setNotice(null)
        }}>
        <Thumbnail pictureId={item.pictureId} /><span>{item.name}</span>
      </button>)}
      {!page.items.length && !page.next && !page.busy && !page.error && <p>{t('communityReviewEmpty', language)}</p>}
      <PageActions {...{ page, language }} />
    </section>
    {id && <ReviewDetails key={id} {...{ id, language, locked, setLocked, onRefresh, onDecided, api }} />}
  </>
}

function ReviewDetails({ id, language, locked, setLocked, onRefresh, onDecided, api }) {
  const [item, setItem] = useState(null)
  const [reason, setReason] = useState('')
  const [error, setError] = useState(null)
  useEffect(() => {
    let active = true
    api.read(id).then((detail) => { if (active) setItem(detail) })
      .catch((problem) => { if (active) setError(problem.code || 'communityUnavailable') })
    return () => { active = false }
  }, [id, api])

  async function decide(status) {
    if (locked) return
    setLocked(true)
    setError(null)
    try {
      await api.decide(item, status, reason)
      onDecided(id, status)
    } catch (problem) {
      setError(!problem.code || problem.code === 'communityUnavailable' ? 'communityReviewSaveError' : problem.code)
    }
    finally { setLocked(false) }
  }

  return <section className="studio-panel community-review-details">
    {item && <>
      <h2>{item.snapshot.name}</h2>
      <CommunityReviewPreview snapshot={item.snapshot} language={language} disabled={locked} />
      {item.description && <p>{item.description}</p>}
      {item.status === 'rejected' ? item.reason && <p>{item.reason}</p> : <>
        <label className="text-field">{t('communityReason', language)}
          <textarea rows={2} maxLength={communityDescriptionLimit} value={reason} disabled={locked}
            onChange={(event) => setReason(event.target.value)} />
        </label>
        <div className="phase-actions">
          <button type="button" className="secondary-button community-reject" onClick={() => decide('rejected')} disabled={locked}>
            {t(item.status === 'pending' ? 'communityReject' : 'communityRemove', language)}
          </button>
          {item.status === 'pending' && <button type="button" className="primary-button" onClick={() => decide('approved')} disabled={locked}>
            {t('communityApprove', language)}
          </button>}
        </div>
      </>}
    </>}
    {(!item || locked) && !error && <p role="status">{t('loading', language)}</p>}
    {error && <div className="community-review-error"><p className="error-message" role="alert">{t(error, language)}</p>
      {(!item || error === 'communityDecisionChanged') &&
        <button type="button" className="secondary-button" onClick={onRefresh}>{t('communityRetry', language)}</button>}
    </div>}
  </section>
}
