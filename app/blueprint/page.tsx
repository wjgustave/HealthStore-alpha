import type { Metadata } from 'next'
import BlueprintBoard from '@/components/blueprint/BlueprintBoard'

export const metadata: Metadata = {
  title: 'Living blueprint — HealthStore',
  description: 'From supplier interest to patient onboarding: the technology at each step of HealthStore.',
}

export default function BlueprintPage() {
  return <BlueprintBoard />
}
