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

/**
 * Probe a mine level at (x,y): containing room + nearby deposits.
 */
export function probeAt(x, y, levelId, rooms, deposits, radius = 45) {
  const levelRooms = rooms.filter((r) => r.levelId === levelId)
  const room = levelRooms.find((r) => pointInPolygon(x, y, r.points)) ?? null

  const nearby = deposits
    .filter((d) => d.levelId === levelId)
    .map((d) => ({ ...d, distance: distance(x, y, d.x, d.y) }))
    .filter((d) => d.distance <= radius)
    .sort((a, b) => a.distance - b.distance)

  const inRock = !room
  const roomPosition = room ? describeRoomPosition(x, y, room) : null

  return {
    x,
    y,
    levelId,
    room,
    roomPosition,
    nearby,
    inRock,
    status: room
      ? nearby.length
        ? 'room-mineral'
        : 'room-empty'
      : nearby.length
        ? 'rock-mineral'
        : 'rock',
  }
}
