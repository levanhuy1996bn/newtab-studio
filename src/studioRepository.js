import { localPictureIds, needsImage, readBackground } from './background.js'
import { readTextLayers } from './typography.js'
import { localCanvasPictures, readCanvas } from './canvasModel.js'
import { personalTypes, readWidgetData } from './widgetModel.js'
import { hasEffectChoice, readEffects } from './effects.js'
import { defaultThemeId } from './themeCatalog.js'
import { defaultStarterLayout, personalLayoutCanvas, starterCanvas } from './widgetLayouts.js'
import { assetReferences, catalogTheme, cleanName, defaultWorkspace, defaultWorkspaceId, editableThemeParts,
  isCustomThemeId, isPersonalLayoutId, isThemeId, personalLayoutLimit, readDesign, readDesignPart, readPalette, readPersonalLayout, readThemeCanvas,
  remapDesign, themeRecord } from './studioData.js'

const databaseName = 'newtab-studio'
const activeId = 'activeTheme'
const pendingPreferencesId = 'restoredPreferences'
const backupTables = ['themes', 'assets', 'assetPreviews', 'studioSettings', 'widgetData', 'drafts', 'workspaces']
let databasePromise
let channel
const listeners = new Set()

export class StudioError extends Error {
  constructor(code) {
    super(code)
    this.code = code
  }
}

function openDatabase() {
  if (!databasePromise) {
    databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 4)
      request.onupgradeneeded = ({ oldVersion }) => {
        const database = request.result
        if (oldVersion === 0) {
          for (const table of ['themes', 'assets', 'assetPreviews', 'studioSettings']) {
            database.createObjectStore(table, { keyPath: 'id' })
          }
        }
        if (oldVersion < 2) database.createObjectStore('widgetData', { keyPath: 'id' })
        if (oldVersion < 3) {
          database.createObjectStore('drafts', { keyPath: 'id' })
          database.createObjectStore('workspaces', { keyPath: 'id' })
        }
        if (oldVersion < 4) database.createObjectStore('cloudSync', { keyPath: 'id' })
      }
      request.onerror = () => reject(request.error)
      let blocked = false
      request.onblocked = () => {
        blocked = true
        reject(new StudioError('libraryError'))
      }
      request.onsuccess = () => {
        const database = request.result
        if (blocked) {
          database.close()
          return
        }
        database.onversionchange = () => {
          database.close()
          databasePromise = undefined
        }
        database.onclose = () => { databasePromise = undefined }
        resolve(database)
      }
    }).catch((error) => {
      databasePromise = undefined
      throw error
    })
  }
  return databasePromise
}

export function result(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function transaction(tables, mode, work) {
  const database = await openDatabase()
  const tx = database.transaction(tables, mode)
  const committed = new Promise((resolve, reject) => {
    tx.oncomplete = resolve
    tx.onabort = () => reject(tx.error ?? new StudioError('studioSaveError'))
  })
  try {
    const [value] = await Promise.all([work((name) => tx.objectStore(name)), committed])
    return value
  } catch (error) {
    try {
      tx.abort()
    } catch {
      // The failed request may have already aborted the transaction.
    }
    throw error
  }
}

function notify(kind) {
  for (const callback of listeners) callback(kind)
}

export function publish(kind) {
  notify(kind)
  channel?.postMessage(kind)
}

export function watchStudio(callback) {
  if (!channel) {
    channel = new BroadcastChannel('newtab-studio-db')
    channel.onmessage = (event) => notify(event.data)
  }
  listeners.add(callback)
  return () => {
    listeners.delete(callback)
    if (listeners.size === 0) {
      channel.close()
      channel = undefined
    }
  }
}

export function readActiveSelection(requestedSelection) {
  return transaction(['studioSettings', 'themes'], 'readonly', async (store) => {
    const selection = requestedSelection ?? await result(store('studioSettings').get(activeId))
    if (!selection) return null
    const document = await result(store('themes').get(selection.themeId))
    if (isCustomThemeId(selection.themeId) && !document) return null
    return {
      ...selection,
      overrides: selection.overrides === undefined ? document?.overrides ?? null : selection.overrides,
      background: selection.useBackground && document?.background ? readBackground(document.background) : null,
      textLayers: readTextLayers(document?.textLayers),
      canvas: readThemeCanvas(selection.themeId, document?.canvas),
      effects: readEffects(document?.effects),
    }
  })
}

function storedDesign(themeId, theme) {
  return { ...readDesign(theme), canvas: readThemeCanvas(themeId, theme?.canvas) }
}

export function readThemeDesign(themeId) {
  return transaction(['themes'], 'readonly', async (store) =>
    storedDesign(themeId, await result(store('themes').get(themeId))))
}

export function readThemeEditor(themeId) {
  return transaction(['themes', 'drafts'], 'readonly', async (store) => {
    const theme = await result(store('themes').get(themeId))
    const design = storedDesign(themeId, theme)
    const drafts = await Promise.all(editableThemeParts.map((part) => result(store('drafts').get(draftId(themeId, part)))))
    const changes = Object.fromEntries(drafts.filter(Boolean).map(({ part, value }) => [
      part, part === 'canvas' ? readThemeCanvas(themeId, value) : value,
    ]))
    return { design: { ...design, overrides: readPalette(theme?.overrides) }, changes,
      draftValues: Object.fromEntries(drafts.filter(Boolean).map(({ part, value }) => [part, value])) }
  })
}

export function readThemePreview(themeId) {
  return transaction(['themes', 'drafts'], 'readonly', async (store) => {
    const drafts = store('drafts')
    const [theme, canvasDraft, effectsDraft] = await Promise.all([
      result(store('themes').get(themeId)), result(drafts.getKey(draftId(themeId, 'canvas'))),
      result(drafts.getKey(draftId(themeId, 'effects'))),
    ])
    const design = readDesign(theme)
    return {
      ...design,
      overrides: readPalette(theme?.overrides),
      canvas: readThemeCanvas(themeId, theme?.canvas),
      hasOwnLayout: Boolean(theme?.canvas || canvasDraft || isCustomThemeId(themeId)),
      hasOwnEffects: Boolean(effectsDraft || hasEffectChoice(design.effects)),
    }
  })
}

export async function saveActiveSelection(selection, {
  background, textLayers, canvas, effects, draftValues, keepBackground = false, sessionOnly = false, previousSelection, layout,
  liveWallpaper,
} = {}) {
  const layoutCanvas = layout && starterCanvas(layout.id, true)
  if (layout && !layoutCanvas) throw new StudioError('saveError')
  const editingBackground = background !== undefined
  const editingText = textLayers !== undefined
  const editingCanvas = canvas !== undefined || Boolean(layoutCanvas)
  const editingEffects = effects !== undefined || liveWallpaper !== undefined
  const editingDesign = editingText || editingCanvas || editingEffects
  const editedBackground = editingBackground ? readBackground(background) : null
  if (editedBackground && needsImage(editedBackground)) throw new StudioError('selectImage')
  if (!isCustomThemeId(selection.themeId) && localPictureIds(editedBackground).length) {
    throw new StudioError('photoThemePreserve')
  }

  const applied = await transaction(['studioSettings', 'themes', 'assets', 'drafts'], 'readwrite', async (store) => {
    const settings = store('studioSettings')
    const themes = store('themes')
    const current = sessionOnly ? previousSelection : await result(settings.get(activeId))
    const saved = await result(themes.get(selection.themeId))
    const custom = isCustomThemeId(selection.themeId)
    if (custom && !saved) throw new StudioError('readError')
    const sameTheme = current?.themeId === selection.themeId
    const nextBackground = editingBackground
      ? editedBackground.type === 'preset' ? null : editedBackground
      : saved?.background ?? null
    const savedEffects = readEffects(saved?.effects)
    const keepEffectsDraft = typeof effects === 'function'
      && await result(store('drafts').getKey(draftId(selection.themeId, 'effects')))
    const effectsInput = effects === undefined || keepEffectsDraft ? savedEffects
      : typeof effects === 'function' ? effects(savedEffects) : effects
    const nextEffects = readEffects(liveWallpaper === undefined ? effectsInput
      : { ...effectsInput, liveWallpaper, suggestionSeen: true })
    const storedEffects = hasEffectChoice(nextEffects) ? nextEffects : null

    if (layoutCanvas && (saved?.canvas || custom || await result(store('drafts').getKey(draftId(selection.themeId, 'canvas'))))) {
      const themeId = newThemeId()
      const copyBackground = sameTheme && !current.useBackground ? null : nextBackground
      const copy = themeRecord({
        ...saved, name: layout.copyName, presetId: saved?.presetId ?? selection.themeId,
        background: copyBackground, canvas: layoutCanvas, effects: storedEffects,
        overrides: selection.overrides, updatedAt: Date.now(),
      }, themeId)
      if (!copy?.name) throw new StudioError('saveError')
      await result(themes.add(copy))
      const applied = { ...selection, themeId, id: activeId, useBackground: Boolean(copyBackground) }
      if (!sessionOnly) await result(settings.put(applied))
      return applied
    }

    const canvasInput = layoutCanvas ?? (typeof canvas === 'function' ? canvas(readThemeCanvas(selection.themeId, saved?.canvas)) : canvas)
    const nextCanvas = readCanvas(editingCanvas ? canvasInput : saved?.canvas)
    const referenced = new Set([
      ...localPictureIds(editedBackground),
      ...(editingCanvas ? localCanvasPictures(nextCanvas) : []),
    ])
    for (const id of referenced) {
      if (!await result(store('assets').getKey(id))) throw new StudioError('missingImage')
    }
    if (editingBackground || editingDesign) {
      const nextText = readTextLayers(editingText ? textLayers : saved?.textLayers)
      if (custom || nextBackground || nextText.length > 0 || editingCanvas || saved?.canvas || storedEffects || saved?.overrides) {
        const phase4 = editingCanvas || saved?.schemaVersion >= 3
        const phase5 = saved?.schemaVersion >= 4 || Boolean(nextCanvas.widgetLayout) || nextCanvas.layers.some((layer) => layer.type === 'widget')
        const phase6 = saved?.schemaVersion >= 5 || Boolean(storedEffects)
        await result(themes.put({
          ...saved, ...(phase4 ? { canvas: nextCanvas } : {}),
          ...(phase6 ? { effects: storedEffects } : {}),
          id: selection.themeId, schemaVersion: custom ? 6 : phase6 ? 5 : phase5 ? 4 : phase4 ? 3 : 2, background: nextBackground,
          textLayers: nextText, updatedAt: Date.now(),
        }))
      } else {
        await result(themes.delete(selection.themeId))
      }
    }
    const useBackground = Boolean(nextBackground && (editingBackground
      || (sameTheme ? current.useBackground && (keepBackground || editingDesign) : keepBackground || editingDesign)))
    const editingPalette = draftValues && Object.hasOwn(draftValues, 'overrides')
    const preservePalette = !editingPalette && sameTheme && !layoutCanvas && (editingBackground || editingText || editingCanvas
      || (effects !== undefined && typeof effects !== 'function'))
    const overrides = preservePalette ? current.overrides : selection.overrides
    if (editingPalette || (custom && !editingBackground && !editingDesign)) {
      const updated = editingBackground || editingDesign ? await result(themes.get(selection.themeId)) : saved
      if (updated || overrides) await result(themes.put({
        id: selection.themeId, schemaVersion: 5, ...updated, overrides,
        ...(editingPalette && { updatedAt: Date.now() }),
      }))
    }
    const applied = { ...selection, id: activeId, overrides, useBackground }
    for (const [part, value] of Object.entries(draftValues ?? {})) {
      const id = draftId(selection.themeId, part)
      const drafts = store('drafts')
      const savedDraft = await result(drafts.get(id))
      if (savedDraft && JSON.stringify(savedDraft.value) === JSON.stringify(value)) await result(drafts.delete(id))
    }
    if (!sessionOnly) await result(settings.put(applied))
    return applied
  })
  publish('selection')
  return applied
}

export function listPictures() {
  return transaction(['assetPreviews'], 'readonly', async (store) => {
    const records = await result(store('assetPreviews').getAll())
    return records.sort((a, b) => b.createdAt - a.createdAt)
  })
}

export function loadWidgetData(id, kind) {
  return transaction(['widgetData'], 'readonly', async (store) => {
    const record = await result(store('widgetData').get(id))
    return readWidgetData(kind, record?.kind === kind ? record.value : undefined)
  })
}

export async function saveWidgetData(id, kind, mutate) {
  if (!personalTypes.has(kind)) throw new StudioError('widgetSaveError')
  await transaction(['widgetData'], 'readwrite', async (store) => {
    const data = store('widgetData')
    const current = await result(data.get(id))
    const previous = readWidgetData(kind, current?.kind === kind ? current.value : undefined)
    await result(data.put({ id, kind, value: readWidgetData(kind, mutate(previous)) }))
  })
  publish('widget:' + id)
}

export function readPicture(id) {
  return transaction(['assets'], 'readonly', async (store) => {
    const asset = await result(store('assets').get(id))
    return asset?.blob ?? null
  })
}

export async function savePicture(metadata, blob, thumbnail) {
  await transaction(['assets', 'assetPreviews'], 'readwrite', async (store) => {
    await result(store('assets').add({ ...metadata, blob }))
    await result(store('assetPreviews').add({ ...metadata, thumbnail }))
  })
  publish('assets')
}

export async function deletePicture(id) {
  await transaction(['themes', 'assets', 'assetPreviews', 'drafts'], 'readwrite', async (store) => {
    const documents = await result(store('themes').getAll())
    if (documents.some((document) => localPictureIds(readBackground(document.background)).includes(id))) {
      throw new StudioError('assetInUse')
    }
    if (documents.some((document) => localCanvasPictures(document.canvas).includes(id))) {
      throw new StudioError('assetInCanvas')
    }
    const drafts = await result(store('drafts').getAll())
    if (drafts.some(({ part, value }) => assetReferences({ [part]: value }).includes(id))) throw new StudioError('assetInUse')
    await result(store('assets').delete(id))
    await result(store('assetPreviews').delete(id))
  })
  publish('assets')
}

const draftId = (themeId, part) => themeId + '|' + part
const newThemeId = () => 'theme:' + crypto.randomUUID()
const newWorkspaceId = () => 'workspace:' + crypto.randomUUID()

export async function saveThemeDraft(themeId, part, value) {
  if (!isThemeId(themeId) || !editableThemeParts.includes(part)) throw new StudioError('saveError')
  const created = await transaction(['drafts', 'themes', 'assets'], 'readwrite', async (store) => {
    if (isCustomThemeId(themeId) && !await result(store('themes').getKey(themeId))) return
    const normalized = readDesignPart(part, value)
    for (const id of assetReferences({ [part]: normalized })) {
      if (!await result(store('assets').getKey(id))) throw new StudioError('missingImage')
    }
    const id = draftId(themeId, part)
    const exists = await result(store('drafts').getKey(id))
    await result(store('drafts').put({ id, themeId, part, value: normalized }))
    return !exists
  })
  if (created) publish('draft')
}

export async function discardThemeDrafts(themeId) {
  await transaction(['drafts'], 'readwrite', (store) => Promise.all(editableThemeParts.map((part) =>
    result(store('drafts').delete(draftId(themeId, part))))))
  publish('draft')
}

export function readThemeLibrary() {
  return transaction(['themes', 'workspaces', 'drafts'], 'readonly', async (store) => {
    const [themes, workspaces, drafts] = await Promise.all(['themes', 'workspaces', 'drafts'].map((name) => result(store(name).getAll())))
    return {
      custom: themes.filter(({ id }) => isCustomThemeId(id)).map(catalogTheme),
      saved: themes.filter(({ id }) => !isCustomThemeId(id)),
      workspaces: [defaultWorkspace, ...workspaces],
      drafts: new Set(drafts.map(({ themeId }) => themeId)),
    }
  })
}

export async function saveWorkspace(name, id = newWorkspaceId()) {
  const workspace = { id, name: cleanName(name) }
  if (!workspace.name || id === defaultWorkspaceId) throw new StudioError('phaseNameRequired')
  await transaction(['workspaces'], 'readwrite', (store) => result(store('workspaces').put(workspace)))
  publish('library')
  return id
}

export async function removeWorkspace(id) {
  if (id === defaultWorkspaceId) return
  await transaction(['workspaces', 'themes'], 'readwrite', async (store) => {
    const themes = store('themes')
    const records = await result(themes.getAll())
    await Promise.all(records.filter((theme) => theme.workspaceId === id)
      .map((theme) => result(themes.put({ ...theme, workspaceId: defaultWorkspaceId }))))
    await result(store('workspaces').delete(id))
  })
  publish('library')
}

export async function saveCustomTheme({ id, sourceId, workspaceId, name, overrides }) {
  const record = await transaction(['themes', 'studioSettings', 'workspaces'], 'readwrite', async (store) => {
    const themes = store('themes')
    const input = id ?? sourceId
    if (!isThemeId(input) || (id && !isCustomThemeId(id))) throw new StudioError('readError')
    if (workspaceId !== defaultWorkspaceId && !await result(store('workspaces').getKey(workspaceId))) {
      throw new StudioError('readError')
    }
    const saved = await result(themes.get(input))
    if (isCustomThemeId(input) && !saved) throw new StudioError('readError')
    const active = !id && await result(store('studioSettings').get(activeId))
    const colors = id ? saved.overrides : overrides ?? (active?.themeId === input ? active.overrides : saved?.overrides)
    const design = readDesign(saved)
    design.canvas = readThemeCanvas(input, saved?.canvas)
    const layers = id ? new Map() : new Map(design.canvas.layers.map((layer) => [layer.id, crypto.randomUUID()]))
    const theme = themeRecord({
      ...remapDesign(design, new Map(), layers), presetId: saved?.presetId ?? input, workspaceId,
      name, overrides: colors,
    }, id ?? newThemeId())
    if (!theme?.name) throw new StudioError('phaseNameRequired')
    await result(themes.put(theme))
    return catalogTheme(theme)
  })
  publish('library')
  return record
}

export async function saveSharedThemeCopy(design, widgets) {
  const layers = new Map(design.canvas.layers.map(({ id }) => [id, crypto.randomUUID()]))
  const record = themeRecord({ ...design, ...remapDesign(design, new Map(), layers) }, newThemeId())
  if (!record?.name || assetReferences(record).length) throw new StudioError('shareUnavailable')
  await transaction(['themes', 'widgetData'], 'readwrite', async (store) => {
    await result(store('themes').add(record))
    await Promise.all(widgets.map(({ id, kind, value }) => result(store('widgetData').add({
      id: layers.get(id), kind, value: readWidgetData(kind, value),
    }))))
  })
  publish('library')
  return record
}

function personalLayoutsRange() {
  return IDBKeyRange.bound('layout:', 'layout;')
}

export function listPersonalLayouts() {
  return transaction(['studioSettings'], 'readonly', async (store) => {
    const values = await result(store('studioSettings').getAll(personalLayoutsRange()))
    return values.map(readPersonalLayout).filter(Boolean).sort((a, b) => b.createdAt - a.createdAt)
  })
}

export async function savePersonalLayout(name, canvas) {
  const entry = readPersonalLayout({ id: 'layout:' + crypto.randomUUID(), name, canvas, createdAt: Date.now() })
  if (!entry) throw new StudioError('phaseNameRequired')
  await transaction(['studioSettings'], 'readwrite', async (store) => {
    const settings = store('studioSettings')
    if (await result(settings.count(personalLayoutsRange())) >= personalLayoutLimit) throw new StudioError('personalLayoutLimit')
    await result(settings.add(entry))
  })
  publish('layouts')
}

export async function createPhotoTheme(name, value, layout = defaultStarterLayout, overrides = null) {
  const background = readBackground(value)
  const ids = localPictureIds(background)
  if (ids.length === 0) throw new StudioError('selectImage')
  const id = newThemeId()
  await transaction(['assets', 'themes', 'studioSettings'], 'readwrite', async (store) => {
    const personal = isPersonalLayoutId(layout) && readPersonalLayout(await result(store('studioSettings').get(layout)))
    const canvas = personal ? personalLayoutCanvas(personal.canvas, true) : starterCanvas(layout, true)
    if (!canvas) throw new StudioError('saveError')
    const theme = themeRecord({ canvas, background, name, presetId: defaultThemeId, overrides }, id)
    if (!theme?.name) throw new StudioError('phaseNameRequired')
    const keys = await Promise.all(ids.map((key) => result(store('assets').getKey(key))))
    if (keys.some((key) => key === undefined)) throw new StudioError('selectImage')
    await result(store('themes').add(theme))
  })
  publish('library')
}

export async function removeCustomTheme(id) {
  if (!isCustomThemeId(id)) return
  await transaction(['themes', 'drafts', 'studioSettings', 'widgetData'], 'readwrite', async (store) => {
    const saved = await result(store('themes').get(id))
    const active = await result(store('studioSettings').get(activeId))
    if (active?.themeId === id) await result(store('studioSettings').delete(activeId))
    for (const part of editableThemeParts) await result(store('drafts').delete(draftId(id, part)))
    for (const layer of readCanvas(saved?.canvas).layers) {
      if (layer.type === 'widget') await result(store('widgetData').delete(layer.id))
    }
    await result(store('themes').delete(id))
  })
  publish('library')
  publish('selection')
}

export function backupSnapshot() {
  return transaction(backupTables, 'readonly', async (store) => {
    const sets = await Promise.all(backupTables.map((table) => result(store(table).getAll())))
    return Object.fromEntries(backupTables.map((table, index) => [table, sets[index]]))
  })
}

export function readPendingPreferences() {
  return transaction(['studioSettings'], 'readonly', (store) =>
    result(store('studioSettings').get(pendingPreferencesId)))
}

export function clearPendingPreferences() {
  return transaction(['studioSettings'], 'readwrite', (store) =>
    result(store('studioSettings').delete(pendingPreferencesId)))
}

export async function installStudioData(data, mode, copyName) {
  await transaction(backupTables, 'readwrite', async (store) => {
    const replace = mode === 'replace'
    if (replace) await Promise.all(backupTables.map((table) => result(store(table).clear())))
    const assets = new Map(data.assets.map(({ id }) => [id, replace ? id : 'asset:' + crypto.randomUUID()]))
    const workspaces = new Map(data.workspaces.map(({ id }) => [id, replace ? id : newWorkspaceId()]))
    const themes = new Map(data.themes.map(({ id }) => [id, replace ? id : newThemeId()]))
    const layers = new Map()
    if (!replace) {
      for (const layer of [
        ...data.themes.flatMap((theme) => theme.canvas.layers),
        ...data.drafts.filter((draft) => draft.part === 'canvas').flatMap((draft) => draft.value.layers),
      ]) {
        if (!layers.has(layer.id)) layers.set(layer.id, crypto.randomUUID())
      }
    }
    const jobs = data.assets.flatMap(({ thumbnail, blob, ...asset }) => {
      const metadata = { ...asset, id: assets.get(asset.id) }
      return [
        ['assets', { ...metadata, blob }],
        ['assetPreviews', { ...metadata, thumbnail }],
      ]
    })
    const personalLayouts = data.personalLayouts ?? []
    if (personalLayouts.length) {
      const count = await result(store('studioSettings').count(personalLayoutsRange()))
      if (count + personalLayouts.length > personalLayoutLimit) throw new StudioError('personalLayoutLimit')
      for (const entry of personalLayouts) {
        jobs.push(['studioSettings', { ...entry, id: replace ? entry.id : 'layout:' + crypto.randomUUID() }])
      }
    }
    for (const workspace of data.workspaces) {
      jobs.push(['workspaces', { ...workspace, id: workspaces.get(workspace.id) }])
    }
    const draftThemes = new Set(data.drafts.map(({ themeId }) => themeId))
    if (!replace) {
      for (const id of draftThemes) {
        if (themes.has(id)) continue
        const customId = newThemeId()
        themes.set(id, customId)
        jobs.push(['themes', themeRecord({ presetId: id, name: copyName(id) }, customId)])
      }
    }
    for (const theme of data.themes) {
      const id = themes.get(theme.id)
      const normalized = themeRecord({
        ...theme, ...remapDesign(theme, assets, layers),
        name: theme.name || copyName(theme.id), presetId: theme.presetId ?? theme.id,
        workspaceId: workspaces.get(theme.workspaceId) ?? defaultWorkspaceId,
      }, id)
      jobs.push(['themes', normalized])
    }
    for (const draft of data.drafts) {
      const themeId = themes.get(draft.themeId) ?? draft.themeId
      const { part, value } = draft
      const remapped = ['canvas', 'background'].includes(part) ? remapDesign({ [part]: value }, assets, layers)[part] : value
      jobs.push(['drafts', { id: draftId(themeId, part), themeId, part, value: remapped }])
    }
    for (const widget of data.widgets) {
      if (replace || layers.has(widget.id)) {
        jobs.push(['widgetData', { ...widget, id: layers.get(widget.id) ?? widget.id }])
      }
    }
    if (replace) {
      if (data.active) jobs.push(['studioSettings', { ...data.active, id: activeId }])
      jobs.push(['studioSettings', { id: pendingPreferencesId, values: data.preferences }])
    }
    await Promise.all(jobs.map(async ([table, record]) => result(store(table).add(record))))
  })
  publish(mode === 'replace' ? 'restore' : 'library')
  if (mode !== 'replace' && data.assets.length) publish('assets')
  if (mode !== 'replace' && data.personalLayouts?.length) publish('layouts')
}
