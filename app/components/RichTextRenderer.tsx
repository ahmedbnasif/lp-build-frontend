import React from 'react'

export function RichTextRenderer({ content }: { content: any }) {
  if (!content?.root?.children) return null

  return (
    <div className="prose prose-lg max-w-none">
      {content.root.children.map((node: any, i: number) => renderNode(node, i))}
    </div>
  )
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
        rel: node.fields?.newTab ? 'noopener noreferrer' : undefined,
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