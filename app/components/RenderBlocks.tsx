import React from 'react'
import { CallToActionBlock } from './blocks/CallToAction/Component'
import { ContentBlock } from './blocks/Content/Component'
import { MediaBlock } from './blocks/MediaBlock/Component'

const blockComponents: Record<string, React.FC<any>> = {
  cta: CallToActionBlock,
  content: ContentBlock,
  mediaBlock: MediaBlock,
}

export const RenderBlocks: React.FC<{ blocks?: any[] }> = ({ blocks }) => {
  if (!blocks?.length) return null

  return (
    <>
      {blocks.map((block, i) => {
        const Block = blockComponents[block.blockType]
        if (!Block) return null
        return <Block key={i} {...block} />
      })}
    </>
  )
}