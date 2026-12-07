import { geoAnchor as defaultAnchor } from '../data/geo.js'
import {
  deposits as defaultDeposits,
  rooms as defaultRooms,
  shafts as defaultShafts,
} from '../data/mine.js'

const KEY = 'oyuk-mine-v2'

function clone(v) {
  return JSON.parse(JSON.stringify(v))
}

export function loadMineState() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return defaultState()
    const parsed = JSON.parse(raw)
    return {
      geoAnchor: { ...defaultAnchor, ...parsed.geoAnchor },
      rooms: Array.isArray(parsed.rooms) ? parsed.rooms : clone(defaultRooms),
      deposits: Array.isArray(parsed.deposits)
        ? parsed.deposits
        : clone(defaultDeposits),
      shafts: Array.isArray(parsed.shafts)
        ? parsed.shafts
        : clone(defaultShafts),
      targetRoomId: parsed.targetRoomId ?? null,
    }
  } catch {
    return defaultState()
  }
}

export function defaultState() {
  return {
    geoAnchor: clone(defaultAnchor),
    rooms: clone(defaultRooms),
    deposits: clone(defaultDeposits),
    shafts: clone(defaultShafts),
    targetRoomId: null,
  }
}

export function saveMineState(state) {
  localStorage.setItem(
    KEY,
    JSON.stringify({
      geoAnchor: state.geoAnchor,
      rooms: state.rooms,
      deposits: state.deposits,
      shafts: state.shafts,
      targetRoomId: state.targetRoomId,
    }),
  )
}

export function exportMineJson(state) {
  return JSON.stringify(
    {
      version: 2,
      exportedAt: new Date().toISOString(),
      geoAnchor: state.geoAnchor,
      rooms: state.rooms,
      deposits: state.deposits,
      shafts: state.shafts,
      targetRoomId: state.targetRoomId,
    },
    null,
    2,
  )
}

export function importMineJson(text) {
  const parsed = JSON.parse(text)
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Geçersiz JSON')
  }
  return {
    geoAnchor: { ...defaultAnchor, ...(parsed.geoAnchor || {}) },
    rooms: Array.isArray(parsed.rooms) ? parsed.rooms : clone(defaultRooms),
    deposits: Array.isArray(parsed.deposits)
      ? parsed.deposits
      : clone(defaultDeposits),
    shafts: Array.isArray(parsed.shafts) ? parsed.shafts : clone(defaultShafts),
    targetRoomId: parsed.targetRoomId ?? null,
  }
}

export function uid(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}
