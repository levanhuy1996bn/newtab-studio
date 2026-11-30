import { Sparkles } from 'lucide-react'
import { effectSpeeds, effectStrengths, readEffects, windSpeeds } from './effects.js'
import { t } from './i18n.js'

const windLevels = { off: 'none', slow: 'subtle', normal: 'normal', fast: 'strong' }

export function LiveWallpaperControl({ checked, onChange, language, motion }) {
  const status = checked && motion
    ? motion.disabled ? 'motionDisabled' : motion.paused ? 'effectWallpaperPaused' : 'effectWallpaperPlaying'
    : null
  return <div className="live-wallpaper-control">
    <label className="text-checkbox">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.currentTarget.checked)} />
      {t('effectLiveWallpaper', language)}
    </label>
    {status && <span role="status">{t(status, language)}</span>}
  </div>
}

export function WindControls({ effects, onChange, animated, language }) {
  const wind = effects.windSpeed ?? 'off'
  return <>
    <label className="wind-range">
      <span>{t('effectWindSpeed', language)}</span>
      <output aria-hidden="true">{t('effect_' + windLevels[wind], language)}</output>
      <input type="range" min={0} max={windSpeeds.length - 1} step={1} value={windSpeeds.indexOf(wind)}
        aria-valuetext={t('effect_' + windLevels[wind], language)}
        onChange={(event) => onChange({ windSpeed: windSpeeds[event.currentTarget.valueAsNumber] })} />
    </label>
    {animated !== undefined && <LiveWallpaperControl checked={animated}
      onChange={(liveWallpaper) => onChange({ liveWallpaper })} language={language} />}
  </>
}

export function SuggestedEffects({ suggestion, draft, skipped, onPreview, onChange, onSkip, language, disabled, motion }) {
  const summary = []
  const { backdrop, speed, strength, windSpeed, liveWallpaper } = suggestion
  if (backdrop !== 'none') summary.push([backdrop, strength, speed].map((value) => t('effect_' + value, language)).join(' · '))
  if (windSpeed) summary.push(t('effectWind', language) + ' · ' + t('effect_' + windLevels[windSpeed], language))
  if (liveWallpaper) summary.push(t('effectLiveWallpaper', language))
  const adjust = (changes) => onChange(readEffects({ ...draft, ...changes }))

  return <fieldset className="suggested-effects" disabled={disabled}>
    <legend><Sparkles size={16} aria-hidden="true" /> {t('effectSuggested', language)}</legend>
    <div className="suggested-effects-summary">
      <ul>{summary.map((item) => <li key={item}>{item}</li>)}</ul>
      <div className="suggested-effects-actions">
        <button type="button" className="secondary-button" aria-pressed={Boolean(draft)}
          onClick={onPreview}>{t('effectTrySuggestion', language)}</button>
        <button type="button" className="text-button" aria-pressed={skipped} onClick={onSkip}>{t('effectSkipSuggestion', language)}</button>
      </div>
    </div>
    {draft && <div className="suggested-effects-controls">
      <label className="text-field">{t('effectField_backdrop', language)}
        <select value={draft.backdrop} onChange={(event) => adjust({ backdrop: event.currentTarget.value })}>
          {['none', 'rain', 'snow'].map((value) => <option key={value} value={value}>{t('effect_' + value, language)}</option>)}
        </select>
      </label>
      {draft.backdrop !== 'none' && [
        ['speed', effectSpeeds], ['strength', effectStrengths],
      ].map(([key, values]) => <label key={key} className="text-field">{t('effectField_' + key, language)}
        <select value={draft[key]} onChange={(event) => adjust({ [key]: event.currentTarget.value })}>
          {values.map((value) => <option key={value} value={value}>{t('effect_' + value, language)}</option>)}
        </select>
      </label>)}
      <WindControls effects={draft} onChange={adjust} language={language} />
      {motion.disabled && <p role="status" className="studio-muted">{t('motionDisabled', language)}</p>}
    </div>}
  </fieldset>
}
