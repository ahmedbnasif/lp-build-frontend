import { cpSync, rmSync, existsSync, mkdirSync, writeFileSync, readFileSync, readdirSync, statSync } from 'fs'
import { join, extname } from 'path'
import { execSync } from 'child_process'

const BUILDER_REPO = 'https://github.com/ahmedbnasif/lp-builder.git'
const TEMP_PATH = './temp-builder'
const FRONTEND_PATH = './app/components'

const folders = [
  { from: 'src/blocks', to: 'blocks' },
  { from: 'src/heros', to: 'heros' },
]

const filesToCopy = [
  { from: 'src/utilities/formatDateTime.ts', to: 'app/utilities/formatDateTime.ts' },
  { from: 'src/utilities/formatAuthors.ts', to: 'app/utilities/formatAuthors.ts' },
  { from: 'src/utilities/ui.ts', to: 'app/utilities/ui.ts' },
  { from: 'src/utilities/deepMerge.ts', to: 'app/utilities/deepMerge.ts' },
  { from: 'src/utilities/useClickableCard.ts', to: 'app/utilities/useClickableCard.ts' },
  { from: 'src/components/ui/textarea.tsx', to: 'app/components/ui/textarea.tsx' },
  { from: 'src/components/ui/select.tsx', to: 'app/components/ui/select.tsx' },
  { from: 'src/components/ui/checkbox.tsx', to: 'app/components/ui/checkbox.tsx' },
  { from: 'src/components/ui/input.tsx', to: 'app/components/ui/input.tsx' },
  { from: 'src/components/ui/button.tsx', to: 'app/components/ui/button.tsx' },
  { from: 'src/components/Card/index.tsx', to: 'app/components/Card/index.tsx' },
]

console.log('📥 Pulling latest from lp-builder...')

if (existsSync(TEMP_PATH)) {
  execSync(`git -C ${TEMP_PATH} pull`, { stdio: 'inherit' })
} else {
  execSync(`git clone --depth 1 ${BUILDER_REPO} ${TEMP_PATH}`, { stdio: 'inherit' })
}

console.log('📂 Syncing folders...')
for (const { from, to } of folders) {
  const src = join(TEMP_PATH, from)
  const dest = join(FRONTEND_PATH, to)
  if (existsSync(dest)) rmSync(dest, { recursive: true })
  mkdirSync(dest, { recursive: true })
  cpSync(src, dest, { recursive: true })
  console.log(`✅ Synced ${from} → ${dest}`)
}

console.log('📄 Syncing files...')
for (const { from, to } of filesToCopy) {
  const src = join(TEMP_PATH, from)
  const dest = join('.', to)
  const dir = dest.substring(0, dest.lastIndexOf('/'))
  if (dir) mkdirSync(dir, { recursive: true })
  if (existsSync(src)) {
    cpSync(src, dest)
    console.log(`✅ Copied ${from} → ${dest}`)
  }
}

// Replace ArchiveBlock with API version
writeFileSync('./app/components/blocks/ArchiveBlock/Component.tsx', `import React from 'react'

export const ArchiveBlock = async ({ introContent, limit }) => {
  const CMS_URL = process.env.NEXT_PUBLIC_CMS_URL || ''

  try {
    const res = await fetch(
      CMS_URL + '/api/posts?where[_status][equals]=published&limit=' + (limit || 10) + '&depth=1',
      { cache: 'no-store' },
    )
    const data = await res.json()
    const posts = data.docs || []

    return (
      <div className="container py-12">
        {introContent?.root?.children && (
          <div className="mb-8 prose prose-lg max-w-none">
            {introContent.root.children.map((node, i) => {
              if (node.type === 'heading') return React.createElement(node.tag || 'h2', { key: i }, node.children?.[0]?.text)
              if (node.type === 'paragraph') return React.createElement('p', { key: i }, node.children?.[0]?.text)
              return null
            })}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => (
            <a key={post.id} href={'/posts/' + post.slug} className="border border-border rounded-xl overflow-hidden hover:shadow-lg transition-shadow">
              {post.heroImage?.cloudinaryUrl && (
                <img src={post.heroImage.cloudinaryUrl} alt={post.heroImage.alt || ''} className="w-full h-48 object-cover" />
              )}
              <div className="p-4">
                <h3 className="font-semibold text-lg mb-2">{post.title}</h3>
                {post.meta?.description && <p className="text-muted-foreground text-sm">{post.meta.description}</p>}
              </div>
            </a>
          ))}
        </div>
      </div>
    )
  } catch (e) {
    return null
  }
}
`)
console.log('✅ Replaced ArchiveBlock with API version')

// Fix Banner Component - replace src/payload-types import
const bannerFile = './app/components/blocks/Banner/Component.tsx'
if (existsSync(bannerFile)) {
  let content = readFileSync(bannerFile, 'utf8')
  content = content.replace(
    "from 'src/payload-types'",
    "from '@/payload-types'"
  )
  
  content = content.replace(
    /enableProse=\{[^}]*\}/g,
    ''
  )
  writeFileSync(bannerFile, content)
  console.log('✅ Fixed Banner Component')
}

// Fix Code CopyButton - replace CopyIcon
const copyButtonFile = './app/components/blocks/Code/CopyButton.tsx'
if (existsSync(copyButtonFile)) {
  let content = readFileSync(copyButtonFile, 'utf8')
  content = content.replace(
    /import.*CopyIcon.*\n/g,
    "import { Copy as CopyIcon } from 'lucide-react'\n"
  )
  writeFileSync(copyButtonFile, content)
  console.log('✅ Fixed CopyButton')
}

function fixImports(dir) {
  if (!existsSync(dir)) return
  const items = readdirSync(dir)
  for (const item of items) {
    const fullPath = join(dir, item)
    if (statSync(fullPath).isDirectory()) {
      fixImports(fullPath)
      continue
    }
    if (!['.ts', '.tsx'].includes(extname(item))) continue

    let content = readFileSync(fullPath, 'utf8')

    const replacements = [
      [/import \{ Media \} from ['"].*?\/components\/Media['"]/g, "import { Media } from '@/components/adapters'"],
      [/import \{ CMSLink \} from ['"].*?\/components\/Link['"]/g, "import { CMSLink } from '@/components/adapters'"],
      [/import RichText from ['"].*?\/components\/RichText['"]/g, "import { RichText } from '@/components/adapters'"],
      [/import \{ RichTextWithStyle \} from ['"].*?['"]/g, "import { RichTextWithStyle } from '@/components/adapters'"],
      [/import \{ useHeaderTheme \} from ['"].*?\/providers\/HeaderTheme['"]/g, "import { useHeaderTheme } from '@/components/adapters'"],
      [/from ['"]src\/utilities\//g, "from '@/utilities/"],
      [/from ['"]\.\.\/\.\.\/components\/Card['"]/g, "from '@/components/Card'"],
      [/import configPromise from ['"]@payload-config['"]/g, "// payload-config removed"],
      [/import \{ getPayload[^}]*\}.*from ['"]payload['"]/g, "// payload removed"],
      [/import.*from ['"]@payloadcms[^'"]*['"]/g, "// payloadcms removed"],
      [/import type.*from ['"]payload['"]/g, "// payload type removed"],
      [/import \{[^}]*\} from ['"]payload['"]/g, "// payload removed"],
      [/from ['"]src\/payload-types['"]/g, "from '@/payload-types'"],
    ]

    for (const [pattern, replacement] of replacements) {
      content = content.replace(pattern, replacement)
    }

    content = content.replace(/\s+src=\{staticImage\}/g, '')
    content = content.replace(/.*@ts-expect-error.*\n/g, '')

    writeFileSync(fullPath, content)
  }
}

// Clear all Payload config files
const configFiles = [
  './app/components/blocks/ArchiveBlock/config.ts',
  './app/components/blocks/Banner/config.ts',
  './app/components/blocks/CallToAction/config.ts',
  './app/components/blocks/Code/config.ts',
  './app/components/blocks/Content/config.ts',
  './app/components/blocks/Form/config.ts',
  './app/components/blocks/MediaBlock/config.ts',
  './app/components/heros/config.ts',
]

for (const configFile of configFiles) {
  if (existsSync(configFile)) {
    writeFileSync(configFile, '// Payload config - not used in client frontend\nexport default {}\n')
    console.log(`✅ Cleared config: ${configFile}`)
  }
}

// Create mock files
const mocks = [
  {
    path: './app/providers/HeaderTheme/index.tsx',
    content: "export { useHeaderTheme } from '@/components/adapters'\n",
  },
  {
    path: './app/components/blocks/components/Card/index.tsx',
    content: "export { Card } from '@/components/Card'\n",
  },
]

for (const mock of mocks) {
  const dir = mock.path.substring(0, mock.path.lastIndexOf('/'))
  mkdirSync(dir, { recursive: true })
  writeFileSync(mock.path, mock.content)
  console.log(`✅ Created mock: ${mock.path}`)
}

// Clean payload-types
writeFileSync('./app/payload-types.ts', `export type Page = any
export type Post = any
export type Media = any
export type Site = any
export type Category = any
export type User = any
export type Form = any
export type FormSubmission = any
export type ArchiveBlock = any
export type BannerBlock = any
export type CallToActionBlock = any
export type CodeBlock = any
export type ContentBlock = any
export type FormBlock = any
export type MediaBlock = any
export type FormType = any
export type DefaultTypedEditorState = any
export type FormFieldBlock = any
export type CountryField = any
export type EmailField = any
export type TextField = any
export type SelectField = any
export type StateField = any
export type CheckboxField = any
export type Header = any
export type Footer = any
export type Config = any
`)
console.log('✅ Created clean payload-types.ts')

// Global type declarations
mkdirSync('./app/types', { recursive: true })
writeFileSync('./app/types/globals.d.ts', `declare type FormType = any
declare type DefaultTypedEditorState = any
declare type FormFieldBlock = any
declare type CountryField = any
declare type EmailField = any
declare type TextField = any
declare type SelectField = any
declare type StateField = any
declare type CheckboxField = any
declare type Field = any
declare type MyFormType = any
`)
console.log('✅ Created globals.d.ts')

console.log('🔧 Fixing imports...')
fixImports(join(FRONTEND_PATH, 'blocks'))
fixImports(join(FRONTEND_PATH, 'heros'))

console.log('🎉 Sync complete!')