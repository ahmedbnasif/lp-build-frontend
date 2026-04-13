import React from 'react'
import { HighImpactHero } from './heros/HighImpact'
import { LowImpactHero } from './heros/LowImpact'
import { MediumImpactHero } from './heros/MediumImpact'
import { SplitHero } from './heros/SplitHero'

const heroes: Record<string, React.FC<any>> = {
  highImpact: HighImpactHero,
  lowImpact: LowImpactHero,
  mediumImpact: MediumImpactHero,
  splitHero: SplitHero,
}

export const RenderHero: React.FC<any> = (props) => {
  const { type } = props || {}
  if (!type || type === 'none') return null
  const HeroToRender = heroes[type]
  if (!HeroToRender) return null
  return <HeroToRender {...props} />
}