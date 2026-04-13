import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { RenderBlocks } from '../components/RenderBlocks'
import { RenderHero } from '../components/RenderHero'

const CMS_URL = process.env.NEXT_PUBLIC_CMS_URL || 'https://lpbuilder.netlify.app'
const SITE_SLUG = process.env.SITE_SLUG || 'portfolio'

async function getPage(slug: string) {
  try {
    const url = `${CMS_URL}/api/pages?where[slug][equals]=${slug}&where[site.slug][equals]=${SITE_SLUG}&where[_status][equals]=published&depth=2`
    const res = await fetch(url, { cache: 'no-store' })
    if (!res.ok) return null
    const data = await res.json()
    return data.docs?.[0] || null
  } catch {
    return null
  }
}

export async function generateStaticParams() {
  try {
    const res = await fetch(
      `${CMS_URL}/api/pages?where[site.slug][equals]=${SITE_SLUG}&where[_status][equals]=published&limit=1000`,
      { cache: 'no-store' },
    )
    const data = await res.json()
    return data.docs?.map(({ slug }: { slug: string }) => ({ slug })) || []
  } catch {
    return []
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const page = await getPage(slug)
  return {
    title: page?.meta?.title || page?.title || '',
    description: page?.meta?.description || '',
  }
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  // Redirect /home to /
  if (slug === 'home') {
    redirect('/')
  }

  const page = await getPage(slug)

  if (!page) return notFound()

  const { hero, layout } = page

  return (
    <article>
      <RenderHero {...hero} />
      <RenderBlocks blocks={layout} />
    </article>
  )
}