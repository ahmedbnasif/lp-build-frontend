import React from 'react'

export type MediaResource = {
  url?: string | null
  cloudinaryUrl?: string | null
  alt?: string | null
  width?: number | null
  height?: number | null
  [key: string]: any
}

export const Media: React.FC<{
  resource?: MediaResource | string | any
  imgClassName?: string
  className?: string
  priority?: boolean
  fill?: boolean
  size?: string
}> = ({ resource, imgClassName, className, fill }) => {
  if (!resource || typeof resource === 'string') return null

  const url = resource?.cloudinaryUrl || resource?.url || ''
  const alt = resource?.alt || ''
  const width = resource?.width || 800
  const height = resource?.height || 600

  if (!url) return null

  if (fill) {
    return (
      <img
        src={url}
        alt={alt}
        className={imgClassName || className || ''}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
      />
    )
  }

  return (
    <img
      src={url}
      alt={alt}
      width={width}
      height={height}
      className={imgClassName || className || ''}
    />
  )
}

export const RichText: React.FC<{
  data?: any
  className?: string
  enableGutter?: boolean
}> = ({ data, className }) => {
  if (!data?.root?.children) return null

  return (
    <div className={`prose prose-lg max-w-none ${className || ''}`}>
      {data.root.children.map((node: any, i: number) => renderNode(node, i))}
    </div>
  )
}

export const CMSLink: React.FC<{
  url?: string | null
  label?: string
  newTab?: boolean | null
  appearance?: string | null
  reference?: any
  type?: string | null
  children?: React.ReactNode
  size?: string
}> = ({ url, label, newTab, appearance, children }) => {
  return (
    <a
      href={url || '#'}
      target={newTab ? '_blank' : undefined}
      rel={newTab ? 'noopener noreferrer' : undefined}
      className={
        appearance === 'outline'
          ? 'border-2 border-current px-6 py-3 rounded-lg font-medium inline-block'
          : 'bg-black text-white px-6 py-3 rounded-lg font-medium inline-block hover:bg-gray-800'
      }
    >
      {children || label}
    </a>
  )
}

export const useHeaderTheme = () => ({
  setHeaderTheme: (_theme?: string) => {},
  headerTheme: 'light',
})

export const RichTextWithStyle: React.FC<{
  richText?: any
  textColor?: string
  fontFamily?: string
  className?: string
}> = ({ richText, className }) => {
  if (!richText) return null
  return <RichText data={richText} className={className} />
}

function renderNode(node: any, key: number): React.ReactNode {
  if (!node) return null

  if (node.type === 'heading') {
    return React.createElement(
      node.tag || 'h2',
      { key },
      node.children?.map((child: any, i: number) => renderNode(child, i)),
    )
  }
  if (node.type === 'paragraph') {
    return React.createElement(
      'p',
      { key },
      node.children?.map((child: any, i: number) => renderNode(child, i)),
    )
  }
  if (node.type === 'text') {
    let text: React.ReactNode = node.text
    if (node.format & 1) text = React.createElement('strong', { key }, text)
    if (node.format & 2) text = React.createElement('em', { key }, text)
    if (node.format & 8) text = React.createElement('u', { key }, text)
    if (node.format & 16) text = React.createElement('code', { key }, text)
    return React.createElement(React.Fragment, { key }, text)
  }
  if (node.type === 'link') {
    return React.createElement(
      'a',
      {
        key,
        href: node.fields?.url || '#',
        target: node.fields?.newTab ? '_blank' : undefined,
      },
      node.children?.map((child: any, i: number) => renderNode(child, i)),
    )
  }
  if (node.type === 'list') {
    return React.createElement(
      node.listType === 'number' ? 'ol' : 'ul',
      { key },
      node.children?.map((child: any, i: number) => renderNode(child, i)),
    )
  }
  if (node.type === 'listitem') {
    return React.createElement(
      'li',
      { key },
      node.children?.map((child: any, i: number) => renderNode(child, i)),
    )
  }
  if (node.type === 'linebreak') {
    return React.createElement('br', { key })
  }
  return null
}