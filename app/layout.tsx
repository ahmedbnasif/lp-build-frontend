import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] })

const CMS_URL = process.env.NEXT_PUBLIC_CMS_URL || 'https://lpbuilder.netlify.app'
const SITE_SLUG = process.env.SITE_SLUG || 'portfolio'

async function getSiteSettings() {
  try {
    const res = await fetch(
      `${CMS_URL}/api/sites?where[slug][equals]=${SITE_SLUG}&depth=0`,
      { cache: 'no-store' },
    )
    if (!res.ok) return null
    const data = await res.json()
    return data.docs?.[0] || null
  } catch {
    return null
  }
}

export const metadata: Metadata = {
  title: 'Portfolio',
  description: '',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const site = await getSiteSettings()
  const theme = site?.settings?.theme || 'dark'

  return (
    <html lang="en" data-theme={theme}>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
      </body>
    </html>
  )
}