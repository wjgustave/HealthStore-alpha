'use client'

import { useState } from 'react'
import type { MockType } from '@/lib/blueprint'

const LINE = '#C5CDD4'
const FILL = '#E3E8EC'

function Field({ label }: { label: string }) {
  return (
    <div className="mb-1.5">
      <div className="text-[9px] font-bold mb-0.5">{label}</div>
      <div className="h-4 rounded-sm border bg-white" style={{ borderColor: LINE }} />
    </div>
  )
}

function SupportSiteMock() {
  return (
    <div className="p-2 text-[10px] leading-snug" style={{ color: 'var(--text-primary)' }}>
      <div className="mb-2 rounded-sm py-2 text-center text-[9px]" style={{ background: FILL, color: 'var(--text-muted)' }}>
        Hero: what HealthStore is
      </div>
      <p className="m-0 mb-2 font-bold">Get your product on HealthStore</p>
      <p className="m-0 mb-2 font-bold underline" style={{ color: 'var(--nhs-blue)' }}>
        Express interest (HS Express) →
      </p>
      <p className="m-0 mb-1 font-bold">Evidence you will need</p>
      <p className="m-0 mb-3" style={{ color: 'var(--text-muted)' }}>
        DTAC, clinical evidence, NICE early value assessment where relevant.
      </p>
      <p className="m-0 mb-3 font-bold">For commissioners</p>
      <p className="m-0 mb-1.5 font-bold">FAQs</p>
      {[1, 2, 3].map(n => (
        <div key={n} className="mb-1.5 rounded-sm border px-1.5 py-1 text-[9px]" style={{ borderColor: LINE }}>
          [Question {n}] +
        </div>
      ))}
      <p className="m-0 mt-2 font-bold">Contact the team</p>
    </div>
  )
}

function ServiceNowMock() {
  const [submitted, setSubmitted] = useState(false)
  return (
    <div className="text-[10px]" style={{ color: 'var(--text-primary)' }}>
      <div className="px-2 py-1 text-[9px] font-bold text-white" style={{ background: '#2E3F4A' }}>
        [ServiceNow] · New request
      </div>
      <div className="p-2">
        <p className="m-0 mb-1.5 font-bold text-[11px]">HS Express: expression of interest</p>
        {submitted ? (
          <div className="mt-4 rounded-sm border p-2 text-center" style={{ borderColor: 'var(--nhs-green)', background: '#E6F5EC' }}>
            <p className="m-0 font-bold" style={{ color: '#004B22' }}>Request submitted</p>
            <p className="m-0 mt-1 text-[9px]">Ref [REQ0001234]. The onboarding team will review it.</p>
            <button type="button" className="mt-2 text-[9px] underline" onClick={() => setSubmitted(false)}>
              Start again
            </button>
          </div>
        ) : (
          <>
            <Field label="Supplier name" />
            <Field label="Product name" />
            <Field label="Condition area" />
            <Field label="Evidence held (e.g. DTAC, NICE)" />
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="mt-1 w-full rounded-sm py-1 text-[10px] font-bold text-white hover:opacity-90"
              style={{ background: 'var(--nhs-blue)' }}
            >
              Submit request
            </button>
          </>
        )}
      </div>
    </div>
  )
}

const STORE_PRODUCTS = [
  { name: 'myCOPD', condition: 'COPD' },
  { name: 'Luscii', condition: 'Heart failure' },
  { name: 'Sleepio', condition: 'Insomnia' },
  { name: 'Joint Academy', condition: 'MSK' },
]

function CommissioningStoreMock() {
  const [selected, setSelected] = useState<string | null>(null)
  return (
    <div className="text-[9px]" style={{ color: 'var(--text-primary)' }}>
      <div className="flex items-center gap-1.5 px-1.5 py-1 text-white" style={{ background: 'var(--nhs-blue)' }}>
        <span className="font-bold text-[9px]">HealthStore</span>
        <span className="flex-1 rounded-sm bg-white px-1 text-[8px] leading-3" style={{ color: 'var(--text-muted)' }}>
          Search products
        </span>
      </div>
      <div className="flex gap-1.5 p-1.5">
        <div className="w-[26%] shrink-0">
          <div className="font-bold mb-1">Filters</div>
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="h-1.5 mb-1 rounded-sm" style={{ background: FILL }} />
          ))}
        </div>
        <div className="flex-1 grid grid-cols-2 gap-1">
          {STORE_PRODUCTS.map(p => {
            const isSelected = selected === p.name
            return (
              <button
                key={p.name}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelected(isSelected ? null : p.name)}
                className="text-left rounded-sm border p-1 bg-white hover:border-[#005EB8]"
                style={{ borderColor: isSelected ? 'var(--nhs-blue)' : LINE, boxShadow: isSelected ? '0 0 0 1px var(--nhs-blue)' : 'none' }}
              >
                <div className="h-6 mb-0.5 rounded-sm" style={{ background: FILL }} />
                <div className="font-bold leading-tight">{p.name}</div>
                <div className="text-[8px]" style={{ color: 'var(--text-muted)' }}>{p.condition} · DTx</div>
              </button>
            )
          })}
        </div>
      </div>
      {selected ? (
        <p className="m-0 px-1.5 text-[8px]" style={{ color: 'var(--nhs-blue)' }}>
          {selected} selected → Express interest
        </p>
      ) : null}
    </div>
  )
}

const TOOLKIT_STEPS = [
  'Contract and funding',
  'Data protection (DPIA)',
  'Clinical safety (DCB0160)',
  'Integration and access',
  'Pathway and referral set-up',
  'Staff training and comms',
  'Go-live and monitoring',
]

function DeploymentToolkitMock() {
  const [done, setDone] = useState<Set<number>>(() => new Set())
  const toggle = (i: number) =>
    setDone(prev => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
  return (
    <div className="p-2 text-[10px]" style={{ color: 'var(--text-primary)' }}>
      <p className="m-0 mb-1 font-bold text-[11px]">Deploy [product] in your area</p>
      <p className="m-0 mb-2 text-[9px]" style={{ color: 'var(--text-muted)' }}>
        Tick each step as your team completes it ({done.size}/{TOOLKIT_STEPS.length})
      </p>
      <ul className="m-0 p-0 list-none">
        {TOOLKIT_STEPS.map((step, i) => (
          <li key={step}>
            <label className="flex items-center gap-1.5 py-1 border-b cursor-pointer" style={{ borderColor: FILL }}>
              <input type="checkbox" checked={done.has(i)} onChange={() => toggle(i)} className="w-3 h-3 accent-[#005EB8]" />
              <span className={done.has(i) ? 'line-through' : ''} style={{ color: done.has(i) ? 'var(--text-muted)' : undefined }}>
                {step}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  )
}

const ONBOARDING_SCREENS = [
  {
    illustration: '[Referral illustration]',
    heading: "You've been referred to [app]",
    body: '[Clinic] has recommended this app to support your care.',
    cta: 'Get started',
  },
  {
    illustration: '[Sign in with NHS login]',
    heading: 'Create your account',
    body: 'Use NHS login so your clinician can see your progress.',
    cta: 'Continue',
  },
  {
    illustration: '[Done illustration]',
    heading: "You're all set",
    body: 'Your care team will see your first readings on their dashboard.',
    cta: 'Start again',
  },
]

function PatientOnboardingMock() {
  const [screen, setScreen] = useState(0)
  const s = ONBOARDING_SCREENS[screen]
  return (
    <div className="flex h-full flex-col p-2 text-[10px]" style={{ color: 'var(--text-primary)' }}>
      <div className="flex gap-1 mb-2" aria-label={`Screen ${screen + 1} of ${ONBOARDING_SCREENS.length}`}>
        {ONBOARDING_SCREENS.map((_, i) => (
          <span key={i} className="h-1 flex-1 rounded-full" style={{ background: i <= screen ? 'var(--nhs-blue)' : FILL }} />
        ))}
      </div>
      <div className="mb-2 flex h-20 items-center justify-center rounded-sm text-[9px]" style={{ background: FILL, color: 'var(--text-muted)' }}>
        {s.illustration}
      </div>
      <p className="m-0 mb-1 font-bold text-[12px] leading-tight">{s.heading}</p>
      <p className="m-0 text-[9px]" style={{ color: 'var(--text-muted)' }}>{s.body}</p>
      <button
        type="button"
        onClick={() => setScreen((screen + 1) % ONBOARDING_SCREENS.length)}
        className="mt-auto w-full rounded-sm py-1.5 text-[10px] font-bold text-white hover:opacity-90"
        style={{ background: 'var(--nhs-blue)' }}
      >
        {s.cta}
      </button>
    </div>
  )
}

function BlankMock() {
  return (
    <div className="flex h-full items-center justify-center p-3 text-center text-[10px]" style={{ background: '#F7F9FC', color: 'var(--text-muted)' }}>
      [Screen placeholder]
      <br />
      Upload a screenshot in edit mode
    </div>
  )
}

export default function LoFiMock({ type }: { type: MockType }) {
  switch (type) {
    case 'support-site':
      return <SupportSiteMock />
    case 'servicenow-eoi':
      return <ServiceNowMock />
    case 'commissioning-store':
      return <CommissioningStoreMock />
    case 'deployment-toolkit':
      return <DeploymentToolkitMock />
    case 'patient-onboarding':
      return <PatientOnboardingMock />
    default:
      return <BlankMock />
  }
}