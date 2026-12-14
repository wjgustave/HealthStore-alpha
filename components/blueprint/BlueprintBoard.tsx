'use client'

import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Download, ImagePlus, Pencil, Plus, RotateCcw, Trash2, Upload, Eye } from 'lucide-react'
import {
  createStage,
  FRAME_LABELS,
  FRAME_TYPES,
  IMAGE_FITS,
  MOCK_LABELS,
  MOCK_TYPES,
  parseBlueprint,
  type Blueprint,
  type BlueprintStage,
  type FrameType,
  type ImageFit,
  type MockType,
} from '@/lib/blueprint'
import { imageFileToDataUrl, resetBlueprint, saveBlueprint, useBlueprint } from '@/lib/blueprintStore'
import DeviceFrame from './DeviceFrame'
import LoFiMock from './LoFiMocks'

type Mode = 'view' | 'edit'
type Status = { tone: 'info' | 'error'; text: string } | null

const CARD_FIELDS = [
  { key: 'whoActs', label: 'Who acts' },
  { key: 'technology', label: 'Technology' },
  { key: 'handsOn', label: 'Hands on to next step' },
] as const

const SELECTED_BLUE = 'var(--nhs-blue)'
const SELECTED_TINT = '#E6F0FB'

const inputClass =
  'w-full rounded-md border bg-white px-2 py-1 text-sm focus:outline-none focus:border-[#005EB8] focus:ring-2 focus:ring-[#005EB8]/20'
const inputStyle = { borderColor: 'var(--border)', color: 'var(--text-primary)', fontWeight: 400 }
const smallLabelClass = 'block text-[11px] font-bold uppercase tracking-wide mb-0.5'

function toolbarButtonClass(primary = false) {
  return `inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed ${
    primary ? 'text-white hover:bg-[#003087]' : 'bg-white hover:bg-[#E6F0FB]'
  }`
}

function toolbarButtonStyle(primary = false): React.CSSProperties {
  return primary
    ? { background: SELECTED_BLUE, borderColor: SELECTED_BLUE }
    : { borderColor: 'var(--nhs-blue)', color: 'var(--nhs-blue)' }
}

function IconButton({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  danger?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={e => {
        e.stopPropagation()
        onClick()
      }}
      disabled={disabled}
      className="inline-flex h-7 w-7 items-center justify-center rounded-md border bg-white hover:bg-[#E6F0FB] disabled:opacity-30 disabled:cursor-not-allowed"
      style={{ borderColor: 'var(--border)', color: danger ? 'var(--nhs-red)' : 'var(--text-secondary)' }}
    >
      {children}
    </button>
  )
}

function StageScreen({ stage }: { stage: BlueprintStage }) {
  return (
    <DeviceFrame frame={stage.frame} address={stage.address}>
      {stage.image ? (
        // eslint-disable-next-line @next/next/no-img-element -- user-supplied data URLs / arbitrary hosts can't go through next/image
        <img
          src={stage.image}
          alt={stage.imageAlt || `Screenshot: ${stage.stageName}`}
          className={`block h-full w-full ${stage.imageFit === 'contain' ? 'object-contain' : 'object-cover object-top'}`}
        />
      ) : (
        <LoFiMock type={stage.mock} />
      )}
    </DeviceFrame>
  )
}

function ScreenSettings({
  stage,
  onChange,
  onStatus,
}: {
  stage: BlueprintStage
  onChange: (patch: Partial<BlueprintStage>) => void
  onStatus: (s: Status) => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const idp = `bp-${stage.id}`
  const isUploaded = !!stage.image?.startsWith('data:')

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const dataUrl = await imageFileToDataUrl(file)
      onChange({ image: dataUrl, imageAlt: stage.imageAlt || file.name.replace(/\.[^.]+$/, '') })
    } catch (err) {
      onStatus({ tone: 'error', text: err instanceof Error ? err.message : 'Could not read that image' })
    }
  }

  return (
    <fieldset className="mt-3 rounded-md border p-2 space-y-2" style={{ borderColor: 'var(--border)', background: '#F7F9FC' }}>
      <legend className="px-1 text-[11px] font-bold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
        Screen
      </legend>
      <div>
        <label htmlFor={`${idp}-frame`} className={smallLabelClass} style={{ color: 'var(--text-muted)' }}>
          Device frame
        </label>
        <select
          id={`${idp}-frame`}
          className={inputClass}
          style={inputStyle}
          value={stage.frame}
          onChange={e => onChange({ frame: e.target.value as FrameType })}
        >
          {FRAME_TYPES.map(f => (
            <option key={f} value={f}>{FRAME_LABELS[f]}</option>
          ))}
        </select>
      </div>
      {stage.frame === 'browser' ? (
        <div>
          <label htmlFor={`${idp}-address`} className={smallLabelClass} style={{ color: 'var(--text-muted)' }}>
            Address bar
          </label>
          <input
            id={`${idp}-address`}
            className={inputClass}
            style={inputStyle}
            value={stage.address}
            onChange={e => onChange({ address: e.target.value })}
          />
        </div>
      ) : null}
      <div>
        <span className={smallLabelClass} style={{ color: 'var(--text-muted)' }}>Screenshot</span>
        <input ref={fileRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden onChange={onFile} />
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1 rounded-md border bg-white px-2 py-1 text-xs font-bold hover:bg-[#E6F0FB]"
            style={{ borderColor: 'var(--nhs-blue)', color: 'var(--nhs-blue)' }}
          >
            <ImagePlus size={14} aria-hidden /> {stage.image ? 'Replace image' : 'Upload image'}
          </button>
          {stage.image ? (
            <button
              type="button"
              onClick={() => onChange({ image: null })}
              className="inline-flex items-center gap-1 rounded-md border bg-white px-2 py-1 text-xs font-bold hover:bg-[#FDECEA]"
              style={{ borderColor: 'var(--border)', color: 'var(--nhs-red)' }}
            >
              <Trash2 size={14} aria-hidden /> Remove
            </button>
          ) : null}
        </div>
      </div>
      <div>
        <label htmlFor={`${idp}-url`} className={smallLabelClass} style={{ color: 'var(--text-muted)' }}>
          Or image URL
        </label>
        <input
          id={`${idp}-url`}
          className={inputClass}
          style={inputStyle}
          placeholder="https://… or /path.png"
          value={isUploaded ? '' : stage.image ?? ''}
          onChange={e => onChange({ image: e.target.value.trim() ? e.target.value : null })}
        />
        {isUploaded ? (
          <p className="m-0 mt-0.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>Using uploaded image</p>
        ) : null}
      </div>
      {stage.image ? (
        <>
          <div>
            <label htmlFor={`${idp}-alt`} className={smallLabelClass} style={{ color: 'var(--text-muted)' }}>
              Image description (alt text)
            </label>
            <input
              id={`${idp}-alt`}
              className={inputClass}
              style={inputStyle}
              value={stage.imageAlt}
              onChange={e => onChange({ imageAlt: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor={`${idp}-fit`} className={smallLabelClass} style={{ color: 'var(--text-muted)' }}>
              Image fit
            </label>
            <select
              id={`${idp}-fit`}
              className={inputClass}
              style={inputStyle}
              value={stage.imageFit}
              onChange={e => onChange({ imageFit: e.target.value as ImageFit })}
            >
              {IMAGE_FITS.map(f => (
                <option key={f} value={f}>{f === 'cover' ? 'Fill frame (crop from top)' : 'Fit whole image'}</option>
              ))}
            </select>
          </div>
        </>
      ) : (
        <div>
          <label htmlFor={`${idp}-mock`} className={smallLabelClass} style={{ color: 'var(--text-muted)' }}>
            Lo-fi mock (no image)
          </label>
          <select
            id={`${idp}-mock`}
            className={inputClass}
            style={inputStyle}
            value={stage.mock}
            onChange={e => onChange({ mock: e.target.value as MockType })}
          >
            {MOCK_TYPES.map(m => (
              <option key={m} value={m}>{MOCK_LABELS[m]}</option>
            ))}
          </select>
        </div>
      )}
    </fieldset>
  )
}

export default function BlueprintBoard() {
  const blueprint = useBlueprint()
  const [mode, setMode] = useState<Mode>('view')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>(null)
  const tabRefs = useRef(new Map<string, HTMLElement>())
  const panelRefs = useRef(new Map<string, HTMLElement>())
  const importRef = useRef<HTMLInputElement>(null)

  const { stages } = blueprint
  const foundIndex = stages.findIndex(s => s.id === selectedId)
  const selectedIndex = foundIndex >= 0 ? foundIndex : 0
  const selected = stages[selectedIndex]
  const editing = mode === 'edit'

  const commit = (next: Blueprint) => {
    const result = saveBlueprint(next)
    setStatus(result.ok ? null : { tone: 'error', text: result.error })
  }

  const updateMeta = (patch: Partial<Pick<Blueprint, 'eyebrow' | 'title' | 'subtitle'>>) =>
    commit({ ...blueprint, ...patch })

  const updateStage = (id: string, patch: Partial<BlueprintStage>) =>
    commit({ ...blueprint, stages: stages.map(s => (s.id === id ? { ...s, ...patch } : s)) })

  const selectIndex = (index: number, focusTab = false) => {
    const stage = stages[index]
    if (!stage) return
    setSelectedId(stage.id)
    panelRefs.current.get(stage.id)?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
    if (focusTab) tabRefs.current.get(stage.id)?.focus()
  }

  const moveStage = (index: number, delta: -1 | 1) => {
    const target = index + delta
    if (target < 0 || target >= stages.length) return
    const next = [...stages]
    ;[next[index], next[target]] = [next[target], next[index]]
    commit({ ...blueprint, stages: next })
    setSelectedId(stages[index].id)
  }

  const removeStage = (index: number) => {
    const stage = stages[index]
    if (!window.confirm(`Remove stage ${index + 1} “${stage.tabLabel || stage.stageName}”?`)) return
    commit({ ...blueprint, stages: stages.filter(s => s.id !== stage.id) })
    const neighbour = stages[index + 1] ?? stages[index - 1]
    setSelectedId(neighbour?.id ?? null)
  }

  const addStage = () => {
    const stage = createStage()
    commit({ ...blueprint, stages: [...stages, stage] })
    setSelectedId(stage.id)
    requestAnimationFrame(() =>
      panelRefs.current.get(stage.id)?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
    )
  }

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(blueprint, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'healthstore-blueprint.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const importJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const parsed = parseBlueprint(JSON.parse(await file.text()))
      if (!parsed) throw new Error('not a blueprint')
      if (!window.confirm('Replace the current blueprint with the imported file?')) return
      const result = saveBlueprint(parsed)
      setSelectedId(parsed.stages[0]?.id ?? null)
      setStatus(result.ok ? { tone: 'info', text: `Imported ${parsed.stages.length} stages from ${file.name}.` } : { tone: 'error', text: result.error })
    } catch {
      setStatus({ tone: 'error', text: `${file.name} isn't a valid blueprint JSON file.` })
    }
  }

  const reset = () => {
    if (!window.confirm('Reset to the default blueprint? Your edits in this browser will be lost.')) return
    resetBlueprint()
    setSelectedId(null)
    setStatus({ tone: 'info', text: 'Blueprint reset to default.' })
  }

  const onTabKeyDown = (e: React.KeyboardEvent, index: number) => {
    const keyTargets: Record<string, number> = {
      ArrowRight: Math.min(index + 1, stages.length - 1),
      ArrowLeft: Math.max(index - 1, 0),
      Home: 0,
      End: stages.length - 1,
    }
    if (!(e.key in keyTargets)) return
    e.preventDefault()
    selectIndex(keyTargets[e.key], true)
  }

  const setRef = (map: Map<string, HTMLElement>, id: string) => (el: HTMLElement | null) => {
    if (el) map.set(id, el)
    else map.delete(id)
  }

  const columnCount = stages.length + (editing ? 1 : 0)

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-6">
        <div className="flex-1 min-w-0 max-w-5xl">
          {editing ? (
            <div className="space-y-2">
              <div>
                <label htmlFor="bp-eyebrow" className={smallLabelClass} style={{ color: 'var(--text-muted)' }}>Eyebrow</label>
                <input id="bp-eyebrow" className={inputClass} style={inputStyle} value={blueprint.eyebrow} onChange={e => updateMeta({ eyebrow: e.target.value })} />
              </div>
              <div>
                <label htmlFor="bp-title" className={smallLabelClass} style={{ color: 'var(--text-muted)' }}>Page title</label>
                <input id="bp-title" className={`${inputClass} text-lg font-bold`} style={{ ...inputStyle, fontWeight: 700 }} value={blueprint.title} onChange={e => updateMeta({ title: e.target.value })} />
              </div>
              <div>
                <label htmlFor="bp-subtitle" className={smallLabelClass} style={{ color: 'var(--text-muted)' }}>Subtitle</label>
                <textarea id="bp-subtitle" rows={2} className={inputClass} style={inputStyle} value={blueprint.subtitle} onChange={e => updateMeta({ subtitle: e.target.value })} />
              </div>
            </div>
          ) : (
            <>
              {blueprint.eyebrow ? (
                <p className="m-0 mb-1 text-sm" style={{ color: 'var(--text-muted)' }}>{blueprint.eyebrow}</p>
              ) : null}
              <h1 className="page-title-h1">{blueprint.title}</h1>
              {blueprint.subtitle ? (
                <p className="m-0 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{blueprint.subtitle}</p>
              ) : null}
            </>
          )}
        </div>

        <div className="flex flex-col items-start lg:items-end gap-3 shrink-0">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Blueprint tools">
            <div className="inline-flex rounded-md border overflow-hidden" style={{ borderColor: 'var(--nhs-blue)' }} role="group" aria-label="Mode">
              {(['view', 'edit'] as const).map(m => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={mode === m}
                  onClick={() => setMode(m)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-bold"
                  style={mode === m ? { background: SELECTED_BLUE, color: '#fff' } : { background: '#fff', color: 'var(--nhs-blue)' }}
                >
                  {m === 'view' ? <Eye size={15} aria-hidden /> : <Pencil size={15} aria-hidden />}
                  {m === 'view' ? 'View' : 'Edit'}
                </button>
              ))}
            </div>
            {editing ? (
              <>
                <button type="button" onClick={exportJson} className={toolbarButtonClass()} style={toolbarButtonStyle()}>
                  <Download size={15} aria-hidden /> Export JSON
                </button>
                <button type="button" onClick={() => importRef.current?.click()} className={toolbarButtonClass()} style={toolbarButtonStyle()}>
                  <Upload size={15} aria-hidden /> Import JSON
                </button>
                <input ref={importRef} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-hidden onChange={importJson} />
                <button type="button" onClick={reset} className={toolbarButtonClass()} style={{ borderColor: 'var(--border)', color: 'var(--nhs-red)' }}>
                  <RotateCcw size={15} aria-hidden /> Reset to default
                </button>
              </>
            ) : null}
          </div>
          <div className="flex gap-2" role="group" aria-label="Stage navigation">
            <button
              type="button"
              onClick={() => selectIndex(selectedIndex - 1)}
              disabled={selectedIndex <= 0}
              className={toolbarButtonClass()}
              style={toolbarButtonStyle()}
            >
              <ArrowLeft size={15} aria-hidden /> Previous
            </button>
            <button
              type="button"
              onClick={() => selectIndex(selectedIndex + 1)}
              disabled={selectedIndex >= stages.length - 1}
              className={toolbarButtonClass(true)}
              style={toolbarButtonStyle(true)}
            >
              Next stage <ArrowRight size={15} aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <div aria-live="polite" className={status ? 'mb-4' : 'sr-only'}>
        {status ? (
          <p
            className="m-0 rounded-md border px-3 py-2 text-sm"
            style={
              status.tone === 'error'
                ? { borderColor: '#f0b4ae', background: '#FDECEA', color: '#7A1210' }
                : { borderColor: '#b9d3ef', background: SELECTED_TINT, color: '#003087' }
            }
          >
            {status.text}
          </p>
        ) : null}
      </div>
      <p className="sr-only" aria-live="polite">
        {selected ? `Stage ${selectedIndex + 1} of ${stages.length}: ${selected.tabLabel} selected` : ''}
      </p>

      <div className="rounded-xl border bg-white hs-surface-card p-4" style={{ borderColor: 'var(--border)' }}>
        {stages.length === 0 && !editing ? (
          <p className="m-0 py-10 text-center" style={{ color: 'var(--text-muted)' }}>
            No stages yet. Switch to Edit to add one.
          </p>
        ) : (
          <div className="overflow-x-auto pb-2">
            <div
              className="grid gap-x-4 gap-y-3"
              style={{
                gridTemplateColumns: `repeat(${columnCount}, minmax(${editing ? 300 : 250}px, 1fr))`,
                gridTemplateRows: 'auto 1fr auto auto auto',
              }}
            >
              <div role="group" aria-label="Stages" className="contents">
                {stages.map((stage, i) => {
                  const isSelected = i === selectedIndex
                  const label = `${i + 1} · ${stage.tabLabel || 'Untitled'}`
                  return editing ? (
                    <div
                      key={stage.id}
                      ref={setRef(tabRefs.current, stage.id)}
                      onClick={() => setSelectedId(stage.id)}
                      className="flex items-center gap-1 rounded-sm border p-1"
                      style={{
                        gridColumn: i + 1,
                        gridRow: 1,
                        background: isSelected ? SELECTED_BLUE : '#fff',
                        borderColor: isSelected ? SELECTED_BLUE : '#9AA5AE',
                      }}
                    >
                      <span className="px-1 text-sm font-bold" style={{ color: isSelected ? '#fff' : 'var(--text-primary)' }}>{i + 1}</span>
                      <input
                        aria-label={`Stage ${i + 1} tab title`}
                        className={`${inputClass} min-w-0 flex-1 py-0.5`}
                        style={inputStyle}
                        value={stage.tabLabel}
                        onFocus={() => setSelectedId(stage.id)}
                        onChange={e => updateStage(stage.id, { tabLabel: e.target.value })}
                      />
                      <IconButton label={`Move stage ${i + 1} left`} onClick={() => moveStage(i, -1)} disabled={i === 0}>
                        <ArrowLeft size={14} aria-hidden />
                      </IconButton>
                      <IconButton label={`Move stage ${i + 1} right`} onClick={() => moveStage(i, 1)} disabled={i === stages.length - 1}>
                        <ArrowRight size={14} aria-hidden />
                      </IconButton>
                      <IconButton label={`Remove stage ${i + 1}`} onClick={() => removeStage(i)} danger>
                        <Trash2 size={14} aria-hidden />
                      </IconButton>
                    </div>
                  ) : (
                    <button
                      key={stage.id}
                      ref={setRef(tabRefs.current, stage.id)}
                      type="button"
                      aria-current={isSelected ? 'step' : undefined}
                      aria-controls={`bp-panel-${stage.id}`}
                      tabIndex={isSelected ? 0 : -1}
                      onClick={() => selectIndex(i)}
                      onKeyDown={e => onTabKeyDown(e, i)}
                      className={`rounded-sm border px-3 py-2 text-sm font-bold truncate ${isSelected ? '' : 'hover:bg-[#E6F0FB]'}`}
                      style={{
                        gridColumn: i + 1,
                        gridRow: 1,
                        background: isSelected ? SELECTED_BLUE : '#fff',
                        borderColor: isSelected ? SELECTED_BLUE : '#9AA5AE',
                        color: isSelected ? '#fff' : 'var(--text-primary)',
                      }}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>

              {stages.map((stage, i) => {
                const isSelected = i === selectedIndex
                return (
                  <section
                    key={stage.id}
                    id={`bp-panel-${stage.id}`}
                    ref={setRef(panelRefs.current, stage.id)}
                    aria-labelledby={`bp-name-${stage.id}`}
                    onClick={() => setSelectedId(stage.id)}
                    className="rounded-sm p-3 flex flex-col scroll-mx-4"
                    style={{
                      gridColumn: i + 1,
                      gridRow: 2,
                      border: isSelected ? `2px solid ${SELECTED_BLUE}` : '2px dashed #C5CDD4',
                      background: '#fff',
                    }}
                  >
                    <p className="m-0 text-[11px] font-bold uppercase tracking-wide" style={{ color: 'var(--nhs-blue)' }}>
                      Stage {i + 1}
                    </p>
                    {editing ? (
                      <>
                        <label htmlFor={`bp-name-input-${stage.id}`} className="sr-only">Stage {i + 1} name</label>
                        <input
                          id={`bp-name-input-${stage.id}`}
                          className={`${inputClass} mb-2 font-bold`}
                          style={{ ...inputStyle, fontWeight: 700 }}
                          value={stage.stageName}
                          onFocus={() => setSelectedId(stage.id)}
                          onChange={e => updateStage(stage.id, { stageName: e.target.value })}
                        />
                        <h2 id={`bp-name-${stage.id}`} className="sr-only">{stage.stageName || `Stage ${i + 1}`}</h2>
                      </>
                    ) : (
                      <h2 id={`bp-name-${stage.id}`} className="m-0 mb-2 text-base leading-snug" style={{ color: 'var(--text-primary)' }}>
                        {stage.stageName}
                      </h2>
                    )}

                    <StageScreen stage={stage} />

                    {editing ? (
                      <>
                        <label htmlFor={`bp-hint-${stage.id}`} className={`${smallLabelClass} mt-3`} style={{ color: 'var(--text-muted)' }}>
                          Interaction hint
                        </label>
                        <input
                          id={`bp-hint-${stage.id}`}
                          className={inputClass}
                          style={inputStyle}
                          value={stage.hint}
                          onFocus={() => setSelectedId(stage.id)}
                          onChange={e => updateStage(stage.id, { hint: e.target.value })}
                        />
                        <ScreenSettings stage={stage} onChange={patch => updateStage(stage.id, patch)} onStatus={setStatus} />
                      </>
                    ) : stage.hint ? (
                      <p className="m-0 mt-3 text-xs" style={{ color: 'var(--text-muted)' }}>{stage.hint}</p>
                    ) : null}
                  </section>
                )
              })}

              {stages.flatMap((stage, i) => {
                const isSelected = i === selectedIndex
                return CARD_FIELDS.map((field, row) => (
                  <div
                    key={`${stage.id}-${field.key}`}
                    onClick={() => setSelectedId(stage.id)}
                    className="rounded-sm border px-3 py-2"
                    style={{
                      gridColumn: i + 1,
                      gridRow: 3 + row,
                      background: isSelected ? SELECTED_TINT : '#fff',
                      borderColor: isSelected ? '#b9d3ef' : 'var(--border)',
                    }}
                  >
                    {editing ? (
                      <>
                        <label htmlFor={`bp-${field.key}-${stage.id}`} className={smallLabelClass} style={{ color: 'var(--text-secondary)' }}>
                          {field.label}
                        </label>
                        <textarea
                          id={`bp-${field.key}-${stage.id}`}
                          rows={2}
                          className={`${inputClass} resize-y`}
                          style={inputStyle}
                          value={stage[field.key]}
                          onFocus={() => setSelectedId(stage.id)}
                          onChange={e => updateStage(stage.id, { [field.key]: e.target.value })}
                        />
                      </>
                    ) : (
                      <>
                        <h3 className="m-0 text-[11px] font-bold uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                          {field.label}
                        </h3>
                        <p className="m-0 mt-0.5 text-sm" style={{ color: 'var(--text-primary)' }}>
                          {stage[field.key] || '—'}
                        </p>
                      </>
                    )}
                  </div>
                ))
              })}

              {editing ? (
                <button
                  type="button"
                  onClick={addStage}
                  className="flex flex-col items-center justify-center gap-2 rounded-sm border-2 border-dashed text-sm font-bold hover:bg-[#E6F0FB] min-h-[200px]"
                  style={{ gridColumn: stages.length + 1, gridRow: '1 / -1', borderColor: 'var(--nhs-blue)', color: 'var(--nhs-blue)' }}
                >
                  <Plus size={22} aria-hidden /> Add stage
                </button>
              ) : null}
            </div>
          </div>
        )}
      </div>

      <p className="mt-4 text-xs" style={{ color: 'var(--text-muted)' }}>
        {editing
          ? 'Edits save automatically to this browser. Export JSON to share or keep a copy; import it on another device.'
          : 'Use the stage tabs (arrow keys move between them) or Previous / Next. Switch to Edit to change any text, screen or stage.'}
      </p>
    </div>
  )
}
