/** Ray-casting point-in-polygon. points: [[x,y], ...] */
export function pointInPolygon(x, y, points) {
  let inside = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i]
    const [xj, yj] = points[j]
    const intersects =
      yi > y !== yj > y &&
      x < ((xj - xi) * (y - yi)) / (yj - yi) + xi
    if (intersects) inside = !inside
  }
  return inside
}

export function distance(ax, ay, bx, by) {
  const dx = ax - bx
  const dy = ay - by
  return Math.hypot(dx, dy)
}

export function centroid(points) {
  let sx = 0
  let sy = 0
  for (const [x, y] of points) {
    sx += x
    sy += y
  }
  const n = points.length || 1
  return { x: sx / n, y: sy / n }
}

export function formatCoord(n) {
  if (!Number.isFinite(n)) return '—'
  return n.toFixed(1)
}

/**
 * Demo yürüyüş: mevcut istasyondan başlar, seçili kattaki odaları dolaşır.
 * Sabit başka kata zıplamaz.
 */
export function buildDemoWalkPath(rooms, levelId, startX, startY) {
  const start = {
    x: Number(startX),
    y: Number(startY),
  }
  if (!Number.isFinite(start.x) || !Number.isFinite(start.y)) {
    return [{ x: 150, y: 130 }]
  }

  const levelRooms = (rooms || []).filter((r) => r.levelId === levelId)
  const points = [{ x: start.x, y: start.y }]

  if (!levelRooms.length) {
    const ring = [
      [20, 0],
      [20, 20],
      [0, 20],
      [-20, 20],
      [-20, 0],
      [-20, -15],
      [0, -15],
      [15, -8],
      [0, 0],
    ]
    for (const [dx, dy] of ring) {
      points.push({ x: start.x + dx, y: start.y + dy })
    }
    return points
  }

  const stops = levelRooms.map((room) => {
    const c = centroid(room.points)
    return { x: c.x, y: c.y, id: room.id, kind: room.kind }
  })

  let cur = { ...start }
  const remaining = [...stops]
  while (remaining.length) {
    remaining.sort(
      (a, b) => distance(cur.x, cur.y, a.x, a.y) - distance(cur.x, cur.y, b.x, b.y),
    )
    const next = remaining.shift()
    const mid = {
      x: (cur.x + next.x) / 2,
      y: (cur.y + next.y) / 2,
    }
    points.push(mid)
    points.push({ x: next.x, y: next.y })
    cur = next
  }

  points.push({
    x: (cur.x + start.x) / 2,
    y: (cur.y + start.y) / 2,
  })
  points.push({ x: start.x, y: start.y })
  return points.map((p) => ({
    x: Number(p.x.toFixed(1)),
    y: Number(p.y.toFixed(1)),
  }))
}

/** Oda sınır kutusuna göre yön + merkeze mesafe. */
export function describeRoomPosition(x, y, room) {
  if (!room) return null
  const c = centroid(room.points)
  const xs = room.points.map((p) => p[0])
  const ys = room.points.map((p) => p[1])
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const spanX = Math.max(maxX - minX, 1e-6)
  const spanY = Math.max(maxY - minY, 1e-6)
  const rx = (x - minX) / spanX
  const ry = (y - minY) / spanY

  const ew = rx < 0.33 ? 'batı' : rx > 0.66 ? 'doğu' : ''
  const ns = ry < 0.33 ? 'güney' : ry > 0.66 ? 'kuzey' : ''
  let sector = 'orta'
  if (ns && ew) sector = `${ns}${ew}`
  else if (ns) sector = ns
  else if (ew) sector = ew

  return {
    sector,
    label: `${room.name} · ${sector} taraf`,
    distToCenter: distance(x, y, c.x, c.y),
    center: c,
    local: { rx, ry },
  }
}

/** Noktadaki yoğunluk (0–1) — zone merkezine mesafeye göre. */
export function sampleDensity(x, y, zones) {
  let best = null
  for (const z of zones) {
    const d = distance(x, y, z.x, z.y)
    if (d > z.radius) continue
    const t = 1 - d / z.radius
    const value = z.intensity * t * t
    if (!best || value > best.value) {
      best = { ...z, value, distance: d }
    }
  }
  return best
}

/**
 * Probe: oda, damar, kapı, mezar, yoğunluk.
 */
export function probeAt(
  x,
  y,
  levelId,
  rooms,
  deposits,
  {
    portals = [],
    tombs = [],
    densityZones = [],
    radius = 45,
  } = {},
) {
  const levelRooms = rooms.filter((r) => r.levelId === levelId)
  const room = levelRooms.find((r) => pointInPolygon(x, y, r.points)) ?? null

  const nearby = deposits
    .filter((d) => d.levelId === levelId)
    .map((d) => ({ ...d, distance: distance(x, y, d.x, d.y) }))
    .filter((d) => d.distance <= radius)
    .sort((a, b) => a.distance - b.distance)

  const nearbyPortals = portals
    .filter((p) => p.levelId === levelId)
    .map((p) => ({ ...p, distance: distance(x, y, p.x, p.y) }))
    .filter((p) => p.distance <= radius)
    .sort((a, b) => a.distance - b.distance)

  const nearbyTombs = tombs
    .filter((t) => t.levelId === levelId)
    .map((t) => ({ ...t, distance: distance(x, y, t.x, t.y) }))
    .filter((t) => t.distance <= radius * 1.2)
    .sort((a, b) => a.distance - b.distance)

  const levelZones = densityZones.filter((z) => z.levelId === levelId)
  const density = sampleDensity(x, y, levelZones)

  const inRock = !room
  const roomPosition = room ? describeRoomPosition(x, y, room) : null

  const closeTomb = nearbyTombs[0] && nearbyTombs[0].distance <= 18

  let status = 'rock'
  if (room && closeTomb) status = 'room-tomb'
  else if (room && nearby.length) status = 'room-mineral'
  else if (room) status = 'room-empty'
  else if (nearby.length) status = 'rock-mineral'

  return {
    x,
    y,
    levelId,
    room,
    roomPosition,
    nearby,
    nearbyPortals,
    nearbyTombs,
    density,
    inRock,
    status,
  }
}
