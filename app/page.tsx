import { notFound } from 'next/navigation'
import { RenderBlocks } from './components/RenderBlocks'
import { RenderHero } from './components/RenderHero'
import type { Metadata } from 'next'

const CMS_URL = process.env.NEXT_PUBLIC_CMS_URL || 'https://lpbuilder.netlify.app'
const SITE_SLUG = process.env.SITE_SLUG || 'portfolio'

async function getHomePage() {
  try {
    const res = await fetch(
      `${CMS_URL}/api/pages?where[slug][equals]=home&where[site.slug][equals]=${SITE_SLUG}&where[_status][equals]=published&depth=2`,
      { cache: 'no-store' },
    )
    if (!res.ok) return null
    const data = await res.json()
    return data.docs?.[0] || null
  } catch {
    return null
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await getHomePage()
  return {
    title: page?.meta?.title || page?.title || '',
    description: page?.meta?.description || '',
  }
}

export default async function RootPage() {
  const page = await getHomePage()

  if (!page) return notFound()

  const { hero, layout } = page

  return (
    <article>
      <RenderHero {...hero} />
      <RenderBlocks blocks={layout} />
    </article>
  )
}