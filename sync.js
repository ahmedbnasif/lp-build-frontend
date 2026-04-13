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

const files = [
  { from: 'src/payload-types.ts', to: 'app/payload-types.ts' },
  { from: 'src/utilities/formatDateTime.ts', to: 'app/utilities/formatDateTime.ts' },
  { from: 'src/utilities/formatAuthors.ts', to: 'app/utilities/formatAuthors.ts' },
  { from: 'src/utilities/ui.ts', to: 'app/utilities/ui.ts' },
  { from: 'src/components/ui/textarea.tsx', to: 'app/components/ui/textarea.tsx' },
  { from: 'src/components/ui/select.tsx', to: 'app/components/ui/select.tsx' },
  { from: 'src/components/ui/checkbox.tsx', to: 'app/components/ui/checkbox.tsx' },
  { from: 'src/components/ui/input.tsx', to: 'app/components/ui/input.tsx' },
  { from: 'src/components/ui/button.tsx', to: 'app/components/ui/button.tsx' },
  { from: 'src/components/Card/index.tsx', to: 'app/components/Card/index.tsx' },
  { from: 'src/fields/linkGroup.ts', to: 'app/fields/linkGroup.ts' },
  { from: 'src/fields/link.ts', to: 'app/fields/link.ts' },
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
for (const { from, to } of files) {
  const src = join(TEMP_PATH, from)
  const dest = join('.', to)
  const dir = dest.substring(0, dest.lastIndexOf('/'))
  if (dir) mkdirSync(dir, { recursive: true })
  if (existsSync(src)) {
    cpSync(src, dest)
    console.log(`✅ Synced ${from} → ${dest}`)
  }
}

function fixImports(dir) {
  if (!existsSync(dir)) return
  const files = readdirSync(dir)
  for (const file of files) {
    const fullPath = join(dir, file)
    if (statSync(fullPath).isDirectory()) {
      fixImports(fullPath)
      continue
    }
    if (!['.ts', '.tsx'].includes(extname(file))) continue

    let content = readFileSync(fullPath, 'utf8')
    let changed = false

    const replacements = [
      [/import \{ Media \} from ['"].*?\/components\/Media['"]/g, "import { Media } from '@/components/adapters'"],
      [/import \{ CMSLink \} from ['"].*?\/components\/Link['"]/g, "import { CMSLink } from '@/components/adapters'"],
      [/import RichText from ['"].*?\/components\/RichText['"]/g, "import { RichText } from '@/components/adapters'"],
      [/import \{ RichTextWithStyle \} from ['"].*?['"]/g, "import { RichTextWithStyle } from '@/components/adapters'"],
      [/import \{ useHeaderTheme \} from ['"].*?\/providers\/HeaderTheme['"]/g, "import { useHeaderTheme } from '@/components/adapters'"],
      [/from ['"]src\/utilities\//g, "from '@/utilities/"],
    ]

    for (const [pattern, replacement] of replacements) {
      const newContent = content.replace(pattern as RegExp, replacement as string)
      if (newContent !== content) {
        content = newContent
        changed = true
      }
    }

    if (changed) {
      writeFileSync(fullPath, content)
      console.log(`🔧 Fixed: ${fullPath}`)
    }
  }
}

console.log('🔧 Fixing imports...')
fixImports(join(FRONTEND_PATH, 'blocks'))
fixImports(join(FRONTEND_PATH, 'heros'))

console.log('🎉 Sync complete!')