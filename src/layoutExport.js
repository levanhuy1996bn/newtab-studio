import { readBackground } from './background.js'
import { readCanvas } from './canvasModel.js'
import { readTextLayers } from './typography.js'
import { hasEffectChoice, readEffects } from './effects.js'

export function exportLayout({ themeId, presetId, overrides, background, textLayers, canvas, effects }) {
  const normalizedEffects = readEffects(effects)
  return {
    format: 'newtab-studio.layout', schemaVersion: 1, themeId, overrides: overrides ?? null,
    ...(presetId && { presetId }),
    background: background ? readBackground(background) : null,
    textLayers: readTextLayers(textLayers),
    canvas: readCanvas(canvas),
    ...(hasEffectChoice(normalizedEffects) ? { effects: normalizedEffects } : {}),
  }
}
