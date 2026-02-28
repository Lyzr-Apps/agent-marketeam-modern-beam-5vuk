'use client'

import { FiFileText, FiShare2, FiMail, FiPackage, FiZap } from 'react-icons/fi'

export type ContentType = 'blog' | 'social' | 'email' | 'product' | 'ad'

interface ContentTypeSelectorProps {
  selected: ContentType
  onSelect: (type: ContentType) => void
}

const CONTENT_TYPES: { id: ContentType; label: string; icon: React.ElementType }[] = [
  { id: 'blog', label: 'Blog Post', icon: FiFileText },
  { id: 'social', label: 'Social Media', icon: FiShare2 },
  { id: 'email', label: 'Email Campaign', icon: FiMail },
  { id: 'product', label: 'Product Description', icon: FiPackage },
  { id: 'ad', label: 'Ad Copy', icon: FiZap },
]

export default function ContentTypeSelector({ selected, onSelect }: ContentTypeSelectorProps) {
  return (
    <div className="mb-6">
      <h2 className="text-sm font-medium text-muted-foreground mb-3 tracking-tight">Content Type</h2>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {CONTENT_TYPES.map((type) => {
          const Icon = type.icon
          const isActive = selected === type.id
          return (
            <button
              key={type.id}
              onClick={() => onSelect(type.id)}
              className={`flex-shrink-0 flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 backdrop-blur-[16px] border ${isActive ? 'bg-primary text-primary-foreground border-primary shadow-md' : 'bg-white/75 border-white/[0.18] text-muted-foreground hover:text-foreground hover:border-primary/30 hover:shadow-sm'}`}
            >
              <Icon className="h-4 w-4" />
              {type.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
