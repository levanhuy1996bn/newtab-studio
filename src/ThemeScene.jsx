import { sceneColors } from './themeCatalog.js'
import { SceneBackground } from './backgroundRendering.jsx'
import { SceneText } from './TextLayers.jsx'
import { SceneCanvas } from './CanvasScene.jsx'
import { hasClockWidget } from './widgetModel.js'
import { SceneEffects } from './SceneEffects.jsx'
import { Clock } from './Clock.jsx'
import { t } from './i18n.js'
import { cloudsOnlyWindWallpaperId, liveWallpaperEnabled, supportsWallpaperRain } from './effects.js'

export { Clock } from './Clock.jsx'

export function ThemeScene({ theme, overrides, background, textLayers, canvas, canvasEditor, language,
  liveWidgets, dockWidgets, sceneClock, still, effects, motion, sampleWidgets, className = '', children }) {
  const [base, mid, accent] = sceneColors(theme, overrides)
  const wallpaper = (!background || background.type === 'preset') ? theme.wallpaper : null
  const visualBackground = wallpaper ?? background
  const animate = effects && !still && !motion?.disabled
  const liveWallpaper = animate && liveWallpaperEnabled(visualBackground, effects)
  const wallpaperRain = animate && effects.backdrop === 'rain'
    && supportsWallpaperRain(visualBackground?.assetId)
  return (
    <div
      className={`scene ${className}`}
      data-motif={theme.motif}
      data-background={visualBackground?.type ?? 'preset'}
      data-parallax={animate && !motion?.paused && effects.backdrop === 'parallax' || undefined}
      style={{ '--scene-base': base, '--scene-mid': mid, '--scene-accent': accent }}
    >
      <div className="scene-art" aria-hidden="true">
        <i className="scene-sun" />
        <i className="scene-form scene-form-back" />
        <i className="scene-form scene-form-front" />
        <i className="scene-grain" />
      </div>
      <SceneBackground background={visualBackground} still={still} paused={motion?.disabled}
        animation={liveWallpaper || wallpaperRain ? {
          liveWallpaper, wallpaperRain, windSpeed: effects.windSpeed, paused: motion?.paused,
        } : undefined} />
      {wallpaper && overrides && <div className="scene-preset-palette" aria-hidden="true" />}
      {animate && <SceneEffects effects={effects} paused={motion?.paused}
        windDecoration={visualBackground?.assetId !== cloudsOnlyWindWallpaperId} />}
      <SceneText layers={textLayers} language={language}>
        {sceneClock
          ? <Clock language={language} config={sceneClock.props.config} color={sceneClock.props.color}
            label={sceneClock.props.config.title || t('widget_digital', language)} />
          : !canvas?.clockManaged && !hasClockWidget(canvas) && children}
      </SceneText>
      <SceneCanvas canvas={canvas} editor={canvasEditor} language={language} liveWidgets={liveWidgets}
        dockWidgets={dockWidgets} sceneClockId={sceneClock?.id} rotateQuotes={!motion?.disabled && !motion?.paused} sampleWidgets={sampleWidgets} />
    </div>
  )
}
