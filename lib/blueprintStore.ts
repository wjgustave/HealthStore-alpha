import { useSyncExternalStore } from 'react'
import { DEFAULT_BLUEPRINT, parseBlueprint, type Blueprint } from '@/lib/blueprint'

/** Client-only persistence for `/blueprint` edits. */
export const BLUEPRINT_STORAGE_KEY = 'healthstore_blueprint_v1'

let current: Blueprint | null = null
const listeners = new Set<() => void>()

function readStored(): Blueprint {
  try {
    const raw = localStorage.getItem(BLUEPRINT_STORAGE_KEY)
    if (raw) return parseBlueprint(JSON.parse(raw)) ?? DEFAULT_BLUEPRINT
  } catch {
    /* ignore corrupt or unavailable storage */
  }
  return DEFAULT_BLUEPRINT
}

function getSnapshot(): Blueprint {
  if (current === null) current = readStored()
  return current
}

function getServerSnapshot(): Blueprint {
  return DEFAULT_BLUEPRINT
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key !== BLUEPRINT_STORAGE_KEY) return
    current = readStored()
    listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export type SaveResult = { ok: boolean; error?: string }

/** Updates the in-memory board immediately; the returned result reports whether it also reached localStorage. */
export function saveBlueprint(next: Blueprint): SaveResult {
  current = next
  listeners.forEach(l => l())
  try {
    localStorage.setItem(BLUEPRINT_STORAGE_KEY, JSON.stringify(next))
    return { ok: true }
  } catch {
    return {
      ok: false,
      error: 'Browser storage is full, so this change will be lost on reload. Use smaller images or export the JSON.',
    }
  }
}

export function resetBlueprint(): void {
  current = DEFAULT_BLUEPRINT
  try {
    localStorage.removeItem(BLUEPRINT_STORAGE_KEY)
  } catch {
    /* ignore */
  }
  listeners.forEach(l => l())
}

export function useBlueprint(): Blueprint {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

/** Downscales an uploaded screenshot so it fits comfortably in localStorage. */
export function imageFileToDataUrl(file: File, maxDimension = 1600): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth, img.naturalHeight))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.naturalWidth * scale)
      canvas.height = Math.round(img.naturalHeight * scale)
      const ctx = canvas.getContext('2d')
      if (!ctx) return reject(new Error('Canvas not supported'))
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      const webp = canvas.toDataURL('image/webp', 0.85)
      resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not read that image'))
    }
    img.src = url
  })
}
