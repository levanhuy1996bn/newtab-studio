import { useEffect, useState } from 'react'
import { t } from '../src/i18n.js'
import { CommunityReviewPreview, PageActions, Thumbnail, usePages } from '../src/CommunityViews.jsx'

const queues = ['pending', 'processed']
const queueKeys = { pending: 'communityReportsPending', processed: 'communityReportsProcessed' }

export function CommunityReports({ api, language }) {
  const [queue, setQueue] = useState('pending')
  const [revision, setRevision] = useState(0)
  const [working, setWorking] = useState(false)
  return <div className="community-review">
    <div className="theme-section-tabs community-review-filters" role="group" aria-label={t('communityReportAdmin', language)}>
      {queues.map((value) => <button type="button" key={value} disabled={working}
        aria-pressed={queue === value} onClick={() => setQueue(value)}>{t(queueKeys[value], language)}</button>)}
    </div>
    <ReportQueue key={queue + revision} {...{ api, language, queue, working, setWorking }}
      reload={() => setRevision((value) => value + 1)} />
  </div>
}

function ReportQueue({ api, language, queue, working, setWorking, reload }) {
  const page = usePages(api.list, queue)
  const [selected, setSelected] = useState(null)
  const [notice, setNotice] = useState(null)

  function resolved(report, decision) {
    page.removeWhere((item) => decision === 'remove'
      ? item.themeId === report.themeId && item.publication === report.publication
      : item.id === report.id)
    setSelected(null)
    setNotice(decision === 'remove' ? 'communityReportRemoved' : 'communityReportDismissed')
  }

  return <>
    <section className="studio-panel community-review-list">
      {notice && <p className="community-review-notice" role="status">{t(notice, language)}</p>}
      {page.items.map((item) => <button type="button" className="community-review-card" key={item.id}
        disabled={working} aria-pressed={selected === item.id} onClick={() => {
          setNotice(null)
          setSelected(item.id)
        }}>
        <Thumbnail pictureId={item.pictureId} />
        <span>{item.name}<small className="admin-report-category">{t('communityReport_' + item.reason, language)}</small></span>
      </button>)}
      {!page.items.length && !page.next && !page.busy && !page.error && <p>{t('communityReportsEmpty', language)}</p>}
      <PageActions {...{ page, language }} />
    </section>
    {selected && <ReportDetails key={selected} id={selected} {...{ api, language, working, setWorking, reload, resolved }} />}
  </>
}

function ReportDetails({ id, api, language, working, setWorking, reload, resolved }) {
  const [report, setReport] = useState(null)
  const [error, setError] = useState(null)
  const [confirmRemove, setConfirmRemove] = useState(false)
  useEffect(() => {
    let active = true
    api.read(id).then((value) => { if (active) setReport(value) })
      .catch((problem) => { if (active) setError(problem.code || 'communityUnavailable') })
    return () => { active = false }
  }, [id, api])

  async function decide(decision) {
    if (!report || working) return
    setWorking(true)
    setError(null)
    try {
      await api.decide(id, decision)
      resolved(report, decision)
    } catch (problem) {
      setError(!problem.code || problem.code === 'communityUnavailable' ? 'communityReportSaveError' : problem.code)
    } finally {
      setWorking(false)
    }
  }

  return <section className="studio-panel community-review-details">
    {report && <>
      <h2>{report.snapshot.name}</h2>
      <div className="admin-report-reason">
        <h3>{t('communityReportReason', language)}</h3>
        <p>{t('communityReport_' + report.reason, language)}</p>
        {report.details && <p>{report.details}</p>}
      </div>
      {report.status === 'pending' && !report.canRemove && <p>{t('communityReportThemeChanged', language)}</p>}
      <CommunityReviewPreview snapshot={report.snapshot} language={language} disabled={working} />
      {report.description && <p className="admin-report-description">{report.description}</p>}
      {report.status !== 'pending' ? <p role="status">
        {t(report.status === 'removed' ? 'communityReportRemoved' : 'communityReportDismissed', language)}
      </p> : confirmRemove ? <>
        <p>{t('communityReportRemoveConfirm', language)}</p>
        <div className="phase-actions">
          <button className="secondary-button" type="button" disabled={working} onClick={() => setConfirmRemove(false)}>
            {t('cancel', language)}
          </button>
          <button className="secondary-button community-reject" type="button" disabled={working} onClick={() => decide('remove')}>
            {t('communityReportRemove', language)}
          </button>
        </div>
      </> : <div className="phase-actions">
        <button className="secondary-button" type="button" disabled={working} onClick={() => decide('dismiss')}>
          {t('communityReportDismiss', language)}
        </button>
        {report.canRemove && <button className="secondary-button community-reject" type="button" disabled={working}
          onClick={() => setConfirmRemove(true)}>{t('communityReportRemove', language)}</button>}
      </div>}
    </>}
    {(!report || working) && !error && <p role="status">{t(working ? 'working' : 'loading', language)}</p>}
    {error && <div className="community-review-error">
      <p className="error-message" role="alert">{t(error, language)}</p>
      {(!report || error === 'communityReportChanged') && <button className="secondary-button" type="button" onClick={reload}>
        {t('communityRetry', language)}
      </button>}
    </div>}
  </section>
}
