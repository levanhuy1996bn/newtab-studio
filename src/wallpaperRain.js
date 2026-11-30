// Puddle polygons follow the water visible in the original WebPs. Drops are
// painted in the air, then splash and ripples are clipped to the matching pool.
export const rainScenes = {
  'bundled:forest-road': {
    bounds: [1198, 194, 188, 700],
    drips: [
      { tip: [1263, 234], pool: [1269, 813], delay: 0.12, fall: 0.91, spread: 53,
        surface: [[1206, 794], [1298, 791], [1329, 802], [1323, 827], [1279, 833], [1207, 828]] },
      { tip: [1305, 224], pool: [1311, 865], delay: 3.45, fall: 0.98, spread: 61,
        surface: [[1244, 843], [1368, 844], [1380, 863], [1371, 886], [1254, 889], [1237, 873]] },
    ],
  },
  'bundled:lanterns-after-rain': {
    bounds: [1338, 99, 150, 689],
    drips: [
      { tip: [1427, 139], pool: [1433, 731], delay: 0.12, fall: 0.9, spread: 37,
        surface: [[1404, 717], [1436, 718], [1451, 716], [1466, 724], [1461, 738], [1440, 744], [1421, 739], [1407, 733]] },
      { tip: [1374, 157], pool: [1380, 754], delay: 3.45, fall: 0.95, spread: 32,
        surface: [[1350, 741], [1370, 744], [1390, 737], [1406, 744], [1406, 759], [1391, 766], [1363, 765], [1351, 759]] },
    ],
  },
  'bundled:village-after-rain': {
    bounds: [535, 47, 271, 865],
    drips: [
      { tip: [573, 223], pool: [581, 879], delay: 0.12, fall: 0.99, spread: 44,
        surface: [[539, 871], [562, 859], [602, 861], [622, 868], [624, 882], [608, 895], [579, 896], [555, 903], [536, 893]] },
      { tip: [746, 82], pool: [752, 819], delay: 3.45, fall: 1.02, spread: 51,
        surface: [[703, 812], [726, 805], [766, 801], [796, 805], [804, 819], [782, 828], [789, 838], [755, 839], [726, 833], [701, 834]] },
    ],
  },
}
const cycle = 7.8
const gathering = 0.53
const rippleLife = 1.13
const rippleInterval = 0.20

export function sampleRainDrip({ tip, pool, delay, fall, spread }, time) {
  const age = ((time - delay) % cycle + cycle) % cycle
  const sinceImpact = age - gathering - fall
  if (sinceImpact < 0) {
    const attached = age < gathering
    const progress = attached ? 0 : (age - gathering) / fall
    const travel = progress * (0.16 + 0.84 * progress)
    return { drop: {
      x: tip[0] + (pool[0] - tip[0]) * progress,
      y: tip[1] + (pool[1] - tip[1]) * travel,
      size: attached ? 0.25 + 0.75 * age / gathering : 1,
      trail: attached ? 0 : 4 + 23 * progress,
    } }
  }

  if (sinceImpact >= rippleLife + rippleInterval * 2) return null
  const rings = []
  for (let ring = 0; ring < 3; ring++) {
    const progress = (sinceImpact - ring * rippleInterval) / rippleLife
    if (progress >= 0 && progress < 1) {
      const fadeIn = Math.min(1, progress * 9 + 0.13)
      rings.push({
        radius: 2 + spread * progress ** 0.78 * (1 - ring * 0.12),
        alpha: fadeIn * (1 - progress) ** 1.35 * (1 - ring * 0.18),
      })
    }
  }
  return { pool, rings, splash: Math.max(0, 1 - sinceImpact / 0.20) }
}

function paintDrop(context, { x, y, size, trail }) {
  if (trail > 0) {
    const streak = context.createLinearGradient(x, y - trail, x, y)
    streak.addColorStop(0, '#a8c8cc00')
    streak.addColorStop(1, '#e2f8f8c9')
    context.strokeStyle = streak
    context.lineWidth = 1.45
    context.beginPath()
    context.moveTo(x - 0.5, y - trail)
    context.lineTo(x, y)
    context.stroke()
  }
  context.beginPath()
  context.moveTo(x, y - 5 * size)
  context.bezierCurveTo(x + 0.2 * size, y - 2 * size, x + 2.9 * size, y - 0.5 * size, x + 2.4 * size, y + 2.1 * size)
  context.bezierCurveTo(x + 2 * size, y + 4.5 * size, x - 2.3 * size, y + 4.5 * size, x - 2.4 * size, y + 1.8 * size)
  context.bezierCurveTo(x - 2.7 * size, y - 0.8 * size, x - 1.2 * size, y - 2 * size, x, y - 5 * size)
  context.fillStyle = '#c4ddded9'
  context.fill()
  context.fillStyle = '#f4fcf3cf'
  context.fillRect(x - 0.85 * size, y + 0.3 * size, 0.85 * size, 2 * size)
}

function paintImpact(context, { pool: [x, y], rings, splash }, surface) {
  context.save()
  context.clip(surface)
  for (const { radius, alpha } of rings) {
    const depth = radius * 0.28
    context.lineWidth = 1.5
    context.strokeStyle = `rgba(19,33,32,${alpha * 0.44})`
    context.beginPath()
    context.ellipse(x, y + 0.8, radius, depth, -0.12, 0, Math.PI * 2)
    context.stroke()
    context.lineWidth = 1.35
    context.strokeStyle = `rgba(235,229,201,${alpha * 0.82})`
    for (const [start, end] of [[0.09, 2.85], [3.43, 5.92]]) {
      context.beginPath()
      context.ellipse(x, y, radius, depth, -0.12, start, end)
      context.stroke()
    }
  }
  if (splash > 0) {
    const travel = 1 - splash
    context.fillStyle = `rgba(240,248,229,${splash * 0.82})`
    for (const direction of [-1, 1]) {
      context.beginPath()
      context.ellipse(x + direction * (2 + 11 * travel), y - 2 - 7 * Math.sin(travel * Math.PI), 1.5, 0.9, 0, 0, Math.PI * 2)
      context.fill()
    }
  }
  context.restore()
}

export function prepareWallpaperRain(id) {
  const { bounds, drips } = rainScenes[id]
  return {
    bounds,
    drips: drips.map(({ surface, ...drip }) => {
      const path = new Path2D()
      path.moveTo(...surface[0])
      for (const point of surface.slice(1)) path.lineTo(...point)
      path.closePath()
      return { ...drip, surface: path }
    }),
  }
}

export function paintWallpaperRain(context, { bounds, drips }, time) {
  context.clearRect(...bounds)
  for (const drip of drips) {
    const state = sampleRainDrip(drip, time)
    if (state?.drop) paintDrop(context, state.drop)
    else if (state) paintImpact(context, state, drip.surface)
  }
}
