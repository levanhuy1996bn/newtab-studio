import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { backdropEffects, effectSpeeds, effectStrengths, entryEffects, liveWallpaperEnabled, readEffects,
  readSchedule, scheduleLimit, supportsLiveWallpaper } from './effects.js'
import { localized, themes, themesById } from './themeCatalog.js'
import { t } from './i18n.js'
import { WindControls } from './WeatherEffectControls.jsx'

const effectFields = {
  backdrop: backdropEffects, text: entryEffects, widget: entryEffects,
  speed: effectSpeeds, strength: effectStrengths, finish: ['once', 'loop'],
}

function ThemeChoice({ label, value, onChange, language, customThemes }) {
  const savedTheme = themesById.get(value)
  const savedThemeIsRetired = savedTheme && !themes.includes(savedTheme)
  return <label className="text-field"><span>{label}</span>
    <select value={value} onChange={(event) => onChange(event.target.value)}>
      {savedThemeIsRetired && <option value={value}>{localized(savedTheme.names, language)}</option>}
      {[...themes, ...customThemes].map((theme) => <option value={theme.id} key={theme.id}>{localized(theme.names, language)}</option>)}
    </select>
  </label>
}

function TimeField({ label, value, onChange }) {
  return <label className="text-field"><span>{label}</span>
    <input type="time" required value={value} onChange={(event) => onChange(event.target.value)} />
  </label>
}

function ScheduleForm({ schedule, language, onSave, onResume, tabSelection, customThemes }) {
  const [draft, setDraft] = useState(schedule)
  const [status, setStatus] = useState(null)
  const [saving, setSaving] = useState(false)
  const mode = draft.mode
  function update(patch) {
    setDraft({ ...draft, ...patch })
    setStatus(null)
  }
  function updateRule(index, patch) {
    update({ rules: draft.rules.map((rule, row) => row === index ? { ...rule, ...patch } : rule) })
  }
  async function save(event) {
    event.preventDefault()
    if (mode === 'dayNight' && draft.day === draft.night
      || mode === 'custom' && draft.rules.some(({ start, end }) => start === end)) {
      setStatus('scheduleSameTime')
      return
    }
    setSaving(true)
    const saved = await onSave(draft)
    setSaving(false)
    if (saved) {
      onResume()
      setStatus('scheduleSaved')
    }
  }
  return <form className="studio-panel effects-panel" onSubmit={save}>
    <h2>{t('scheduleTitle', language)}</h2>
    <label className="text-field"><span>{t('scheduleMode', language)}</span>
      <select value={mode} onChange={(event) => update({ mode: event.target.value })}>
        {['off', 'dayNight', 'custom'].map((key) => <option value={key} key={key}>{t('schedule_' + key, language)}</option>)}
      </select>
    </label>
    {mode === 'dayNight' && <>
      <div className="text-control-pair">
        <TimeField label={t('dayStart', language)} value={draft.day} onChange={(day) => update({ day })} />
        <ThemeChoice label={t('dayTheme', language)} value={draft.dayThemeId} onChange={(dayThemeId) => update({ dayThemeId })} language={language} customThemes={customThemes} />
      </div>
      <div className="text-control-pair">
        <TimeField label={t('nightStart', language)} value={draft.night} onChange={(night) => update({ night })} />
        <ThemeChoice label={t('nightTheme', language)} value={draft.nightThemeId} onChange={(nightThemeId) => update({ nightThemeId })} language={language} customThemes={customThemes} />
      </div>
    </>}
    {mode === 'custom' && <>
      <p className="studio-muted">{t('scheduleRuleHelp', language)}</p>
      {draft.rules.map((rule, index) => <div className="effects-schedule-row" key={index} role="group" aria-label={t('scheduleSlot', language) + ' ' + (index + 1)}>
        <TimeField label={t('scheduleStart', language)} value={rule.start} onChange={(start) => updateRule(index, { start })} />
        <TimeField label={t('scheduleEnd', language)} value={rule.end} onChange={(end) => updateRule(index, { end })} />
        <ThemeChoice label={t('scheduleTheme', language)} value={rule.themeId} onChange={(themeId) => updateRule(index, { themeId })} language={language} customThemes={customThemes} />
        <button type="button" className="secondary-button" aria-label={t('scheduleRemove', language)}
          onClick={() => update({ rules: draft.rules.filter((_, row) => row !== index) })}><Trash2 size={16} aria-hidden="true" /></button>
      </div>)}
      <button type="button" className="secondary-button" disabled={draft.rules.length >= scheduleLimit}
        onClick={() => update({ rules: [...draft.rules, { start: '08:00', end: '18:00', themeId: readSchedule().dayThemeId }] })}>
        <Plus size={16} aria-hidden="true" /> {t('scheduleAdd', language)}
      </button>
    </>}
    {mode !== 'off' && <p className="studio-muted">{t('scheduleSessionHelp', language)}</p>}
    {status && <p role={status === 'scheduleSameTime' ? 'alert' : 'status'}>{t(status, language)}</p>}
    <div className="tab-actions">
      <button type="submit" className="primary-button" disabled={saving}>{t('scheduleSave', language)}</button>
      {tabSelection && <button type="button" className="secondary-button" onClick={onResume}>{t('scheduleResume', language)}</button>}
    </div>
  </form>
}

export function EffectsStudio({ theme, design, motion, language, saving, onChange, onReplay }) {
  const { effects, background } = design
  const visualBackground = background?.type === 'preset' ? theme.wallpaper : background
  const setEffects = (change) => onChange('effects', (previous) =>
    readEffects({ ...(typeof change === 'function' ? change(previous) : change), suggestionSeen: true }))

  return <fieldset className="studio-panel effects-panel" disabled={saving} aria-label={t('effectTitle', language)}>
      {Object.entries(effectFields).map(([key, items]) => <label key={key} className="text-field">
        <span>{t('effectField_' + key, language)}</span>
        <select aria-label={t('effectField_' + key, language)} value={effects[key]} onChange={(event) => {
          const value = event.target.value
          setEffects((previous) => ({ ...previous, [key]: value }))
          onReplay()
        }}>
          {items.map((value) => <option value={value} key={value}>{t('effect_' + value, language)}</option>)}
        </select>
      </label>)}
      <WindControls effects={effects} language={language}
        animated={supportsLiveWallpaper(visualBackground) ? liveWallpaperEnabled(visualBackground, effects) : undefined}
        onChange={(changes) => setEffects((previous) => readEffects({ ...previous, ...changes }))} />
      {motion.disabled && <p role="status" className="studio-muted">{t('motionDisabled', language)}</p>}
      <div className="tab-actions">
        <button type="button" className="secondary-button" disabled={motion.disabled} onClick={onReplay}>{t('effectReplay', language)}</button>
      </div>
  </fieldset>
}

export function ThemeScheduleSettings({ preferences, customThemes }) {
  const { language, schedule, setSchedule, tabSelection, resumeSchedule } = preferences
  return <ScheduleForm {...{ schedule, tabSelection, language, customThemes }} onSave={setSchedule} onResume={resumeSchedule} />
}
