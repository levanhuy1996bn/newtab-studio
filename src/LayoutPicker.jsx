import { Check, Image, LayoutTemplate } from 'lucide-react'
import { canvasSize } from './canvasModel.js'
import { t } from './i18n.js'
import { starterCanvas, starterLayouts } from './widgetLayouts.js'

const previews = Object.fromEntries(Object.keys(starterLayouts).map((id) => [id, starterCanvas(id).layers]))

export function LayoutPicker({ value, onChange, language, disabled, showCurrent, children }) {
  const options = showCurrent ? ['current', ...Object.keys(previews)] : Object.keys(previews)
  return <div className="starter-picker">
    <fieldset disabled={disabled}>
      <legend>{t('starterLayouts', language)}</legend>
      <div className="starter-options">
        {options.map((id) => <button key={id} type="button" aria-pressed={value === id}
          className="starter-option" onClick={() => onChange(id)}>
          <span className="starter-thumbnail" aria-hidden="true">
            {id === 'current' && <LayoutTemplate size={18} />}
            {id === 'wallpaper' && <Image size={20} />}
            {previews[id]?.map(({ id: layerId, x, y, width, height, props: { kind } }) => (
              <i key={layerId} data-kind={kind} style={{
                left: x / canvasSize.width * 100 + '%', top: y / canvasSize.height * 100 + '%',
                width: width / canvasSize.width * 100 + '%', height: height / canvasSize.height * 100 + '%',
              }} />
            ))}
            {value === id && <Check className="starter-check" size={13} />}
          </span>
          <span>{t('starter_' + id, language)}</span>
        </button>)}
      </div>
    </fieldset>
    {children}
  </div>
}
