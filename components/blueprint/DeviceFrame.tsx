import type { FrameType } from '@/lib/blueprint'

/** Lo-fi device chrome around a stage's screen. Screen heights are fixed so columns line up across the board. */
export default function DeviceFrame({
  frame,
  address,
  children,
}: {
  frame: FrameType
  address: string
  children: React.ReactNode
}) {
  if (frame === 'browser') {
    return (
      <div className="rounded-md border overflow-hidden bg-white" style={{ borderColor: '#9AA5AE' }}>
        <div className="flex items-center gap-1.5 px-2 py-1 border-b" style={{ borderColor: '#C5CDD4', background: '#EEF1F3' }}>
          <span aria-hidden className="w-2 h-2 rounded-full shrink-0" style={{ background: '#9AA5AE' }} />
          <span
            className="flex-1 min-w-0 truncate rounded-sm border px-1.5 text-[10px] leading-4 bg-white"
            style={{ borderColor: '#C5CDD4', color: 'var(--text-muted)' }}
          >
            {address || '\u00a0'}
          </span>
        </div>
        <div className="h-[280px] overflow-y-auto">{children}</div>
      </div>
    )
  }

  if (frame === 'laptop') {
    return (
      <div className="px-2 pt-1">
        <div className="rounded-t-lg p-1.5 pb-2" style={{ background: '#2E3F4A' }}>
          <div className="h-[230px] overflow-y-auto bg-white rounded-sm">{children}</div>
        </div>
        <div aria-hidden className="h-2.5 -mx-2 rounded-b-md" style={{ background: '#425563' }} />
        <div aria-hidden className="h-1 mx-[38%] rounded-b" style={{ background: '#768692' }} />
      </div>
    )
  }

  if (frame === 'desktop') {
    return (
      <div className="px-1 pt-1">
        <div className="rounded-md p-1.5" style={{ background: '#2E3F4A' }}>
          <div className="h-[220px] overflow-y-auto bg-white rounded-sm">{children}</div>
        </div>
        <div aria-hidden className="mx-auto w-6 h-7" style={{ background: '#425563' }} />
        <div aria-hidden className="mx-auto w-24 h-1.5 rounded-t" style={{ background: '#425563' }} />
      </div>
    )
  }

  if (frame === 'phone') {
    return (
      <div className="mx-auto w-[168px] rounded-[22px] p-2" style={{ background: '#2E3F4A' }}>
        <div aria-hidden className="mx-auto mb-1.5 w-10 h-1 rounded-full" style={{ background: '#768692' }} />
        <div className="h-[290px] overflow-y-auto bg-white rounded-[12px]">{children}</div>
      </div>
    )
  }

  return (
    <div className="h-[280px] overflow-y-auto rounded-md border bg-white" style={{ borderColor: 'var(--border)' }}>
      {children}
    </div>
  )
}
