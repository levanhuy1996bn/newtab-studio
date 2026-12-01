import { useMemo } from 'react'
import { NewTab } from './NewTab.jsx'
import { useMotionPreference } from './SceneEffects.jsx'
import { sampleShareTheme } from './themeShare.js'
import { themesById } from './themeCatalog.js'

export function SharedThemeScene({ snapshot, language, tools, browserPreview = false, previewViewport }) {
  const motion = useMotionPreference(false)
  const { design } = useMemo(() => sampleShareTheme(snapshot, language), [snapshot, language])
  const theme = { ...themesById.get(design.presetId), names: [design.name, design.name] }
  return <div className="immersive-tab shared-scene">
    <NewTab theme={theme} active={design} language={language} motion={motion}
      sample={browserPreview ? 'share' : 'share-local'} preview={Boolean(previewViewport)} previewViewport={previewViewport} focusMode />
    {tools && <div className="shared-scene-tools">{tools}</div>}
  </div>
}
