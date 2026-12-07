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

  return {
    x,
    y,
    levelId,
    room,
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
