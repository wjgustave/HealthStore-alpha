import defaultBlueprintJson from '@/content/blueprint/default-blueprint.json'

/** Living blueprint (`/blueprint`): one JSON config drives the whole board, so it can be exported and reused as a template. */

export const BLUEPRINT_VERSION = 1

export const FRAME_TYPES = ['browser', 'laptop', 'desktop', 'phone', 'none'] as const
export type FrameType = (typeof FRAME_TYPES)[number]

export const FRAME_LABELS: Record<FrameType, string> = {
  browser: 'Browser window',
  laptop: 'Laptop',
  desktop: 'Desktop monitor',
  phone: 'Phone',
  none: 'No frame',
}

/** Built-in lo-fi mock screens, shown when a stage has no uploaded image. */
export const MOCK_TYPES = [
  'support-site',
  'servicenow-eoi',
  'commissioning-store',
  'deployment-toolkit',
  'patient-onboarding',
  'blank',
] as const
export type MockType = (typeof MOCK_TYPES)[number]

export const MOCK_LABELS: Record<MockType, string> = {
  'support-site': 'Support web page',
  'servicenow-eoi': 'ServiceNow request form',
  'commissioning-store': 'Commissioning store',
  'deployment-toolkit': 'Deployment checklist',
  'patient-onboarding': 'Patient onboarding (mobile)',
  blank: 'Blank placeholder',
}

export const IMAGE_FITS = ['cover', 'contain'] as const
export type ImageFit = (typeof IMAGE_FITS)[number]

export type BlueprintStage = {
  id: string
  tabLabel: string
  stageName: string
  frame: FrameType
  /** Text in the browser frame's address bar (browser frame only). */
  address: string
  mock: MockType
  /** Data URL or absolute/relative URL; `null` falls back to the lo-fi mock. */
  image: string | null
  imageAlt: string
  imageFit: ImageFit
  hint: string
  whoActs: string
  technology: string
  handsOn: string
}

export type Blueprint = {
  version: number
  eyebrow: string
  title: string
  subtitle: string
  stages: BlueprintStage[]
}

function str(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function oneOf<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback
}

export function newStageId(): string {
  return `stage-${Math.random().toString(36).slice(2, 10)}`
}

export function createStage(overrides: Partial<BlueprintStage> = {}): BlueprintStage {
  return {
    id: newStageId(),
    tabLabel: 'New stage',
    stageName: 'New stage',
    frame: 'browser',
    address: '[page URL]',
    mock: 'blank',
    image: null,
    imageAlt: '',
    imageFit: 'cover',
    hint: 'Describe the interaction',
    whoActs: '',
    technology: '',
    handsOn: '',
    ...overrides,
  }
}

function parseStage(raw: unknown, usedIds: Set<string>): BlueprintStage | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  let id = str(r.id).trim()
  if (!id || usedIds.has(id)) id = newStageId()
  usedIds.add(id)
  const image = typeof r.image === 'string' && r.image.trim() ? r.image : null
  return {
    id,
    tabLabel: str(r.tabLabel),
    stageName: str(r.stageName),
    frame: oneOf(r.frame, FRAME_TYPES, 'browser'),
    address: str(r.address),
    mock: oneOf(r.mock, MOCK_TYPES, 'blank'),
    image,
    imageAlt: str(r.imageAlt),
    imageFit: oneOf(r.imageFit, IMAGE_FITS, 'cover'),
    hint: str(r.hint),
    whoActs: str(r.whoActs),
    technology: str(r.technology),
    handsOn: str(r.handsOn),
  }
}

/** Validates and normalises unknown JSON (localStorage or an imported file). Returns `null` if it is not a blueprint. */
export function parseBlueprint(raw: unknown): Blueprint | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  if (!Array.isArray(r.stages)) return null
  const usedIds = new Set<string>()
  const stages = r.stages
    .map(s => parseStage(s, usedIds))
    .filter((s): s is BlueprintStage => s !== null)
  return {
    version: BLUEPRINT_VERSION,
    eyebrow: str(r.eyebrow),
    title: str(r.title),
    subtitle: str(r.subtitle),
    stages,
  }
}

export const DEFAULT_BLUEPRINT: Blueprint = parseBlueprint(defaultBlueprintJson)!
