import { useEffect, useRef, useState } from 'react'
import { ExternalLink, Play } from 'lucide-react'
import { t } from './i18n.js'
import { allowYoutubePlayer, youtubeEmbedUrl, youtubeOrigin, youtubePlayerMinimum, youtubeVideoId } from './youtube.js'

function watchUrl(videoId) {
  return youtubeOrigin + '/watch?v=' + videoId
}

export function YouTubeField({ videoId, language, disabled, onChange }) {
  const [input, setInput] = useState(null)
  const [invalid, setInvalid] = useState(false)
  return <label className="text-field youtube-url">
    <span>{t('youtubeUrl', language)}</span>
    <input type="url" disabled={disabled} placeholder="https://youtu.be/…"
      value={input ?? (videoId ? watchUrl(videoId) : '')} aria-invalid={invalid || undefined}
      onChange={(event) => {
        const value = event.target.value
        const id = youtubeVideoId(value)
        setInput(value)
        setInvalid(false)
        if (id || !value.trim()) onChange(id)
      }}
      onBlur={(event) => {
        const value = event.target.value.trim()
        setInvalid(Boolean(value && !youtubeVideoId(value)))
      }} />
    {invalid && <span role="status">{t('youtubeInvalid', language)}</span>}
  </label>
}

export function YouTube({ config, language, live, sample }) {
  const stage = useRef(null)
  const [fits, setFits] = useState(false)
  const [playing, setPlaying] = useState('')
  const [busy, setBusy] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  const id = config.videoId
  const canPlay = live || sample === 'share'
  const ready = canPlay && Boolean(id) && fits
  const showPlayer = ready && playing === id

  useEffect(() => {
    const element = stage.current
    const observer = new ResizeObserver(() => setFits(
      element.clientWidth >= youtubePlayerMinimum && element.clientHeight >= youtubePlayerMinimum,
    ))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!ready) setPlaying('')
  }, [ready])

  async function play() {
    setBusy(true)
    setUnavailable(false)
    try {
      if ((sample === 'share' && !globalThis.chrome?.runtime?.id) || await allowYoutubePlayer()) {
        const element = stage.current
        if (element && element.clientWidth >= youtubePlayerMinimum && element.clientHeight >= youtubePlayerMinimum) setPlaying(id)
      } else setUnavailable(true)
    } catch {
      setUnavailable(true)
    } finally {
      setBusy(false)
    }
  }

  return <>
    <div className="youtube-stage" ref={stage}>
      {showPlayer ? <iframe title={config.title || t('widget_youtube', language)} src={youtubeEmbedUrl(id)}
        referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        : <div className="youtube-placeholder">
          {canPlay && id ? <button type="button" disabled={!ready || busy} onClick={() => void play()}>
            <Play size={15} aria-hidden="true" /> {t(busy ? 'working' : 'youtubePlay', language)}
          </button> : <Play size={24} aria-hidden="true" />}
          {typeof sample === 'string' && <p>{t('shareSampleVideo', language)}</p>}
          {!id && <p>{t('youtubeSetup', language)}</p>}
          {canPlay && id && !fits && <p>{t('youtubeSmall', language)}</p>}
          {unavailable && <p role="status">{t('youtubeUnavailable', language)}</p>}
        </div>}
    </div>
    {canPlay && id && <div className="youtube-actions">
      <a href={watchUrl(id)} target="_blank" rel="noopener noreferrer">
        <ExternalLink size={13} aria-hidden="true" /> {t('youtubeOpen', language)}
      </a>
      {showPlayer && <button type="button" onClick={() => setPlaying('')}>{t('youtubeStop', language)}</button>}
    </div>}
  </>
}
