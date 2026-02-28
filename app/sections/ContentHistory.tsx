'use client'

import React, { useState } from 'react'
import { FiSearch, FiTrash2, FiFileText, FiShare2, FiMail, FiPackage, FiZap, FiX } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { Checkbox } from '@/components/ui/checkbox'

export interface HistoryItem {
  id: string
  headline: string
  content: string
  contentType: string
  seoScore: number
  createdAt: string
  tone: string
}

interface ContentHistoryProps {
  history: HistoryItem[]
  onDelete: (ids: string[]) => void
}

const TYPE_ICONS: Record<string, React.ElementType> = {
  blog: FiFileText,
  social: FiShare2,
  email: FiMail,
  product: FiPackage,
  ad: FiZap,
}

const TYPE_LABELS: Record<string, string> = {
  blog: 'Blog Post',
  social: 'Social Media',
  email: 'Email Campaign',
  product: 'Product Description',
  ad: 'Ad Copy',
}

export default function ContentHistory({ history, onDelete }: ContentHistoryProps) {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [viewItem, setViewItem] = useState<HistoryItem | null>(null)

  const filtered = history.filter((item) => {
    const matchSearch = !search || item.headline.toLowerCase().includes(search.toLowerCase()) || item.content.toLowerCase().includes(search.toLowerCase())
    const matchType = typeFilter === 'all' || item.contentType === typeFilter
    return matchSearch && matchType
  })

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])
  }

  const handleBulkDelete = () => {
    onDelete(selectedIds)
    setSelectedIds([])
  }

  const scoreColor = (score: number) => score >= 70 ? 'text-green-600 bg-green-50' : score >= 50 ? 'text-yellow-600 bg-yellow-50' : 'text-red-500 bg-red-50'

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold tracking-tight">Content History</h2>
        {selectedIds.length > 0 && (
          <Button variant="destructive" size="sm" onClick={handleBulkDelete} className="rounded-xl gap-2">
            <FiTrash2 className="h-3.5 w-3.5" /> Delete ({selectedIds.length})
          </Button>
        )}
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by topic..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 rounded-xl bg-white/60"
          />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[180px] rounded-xl bg-white/60">
            <SelectValue placeholder="All types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="blog">Blog Post</SelectItem>
            <SelectItem value="social">Social Media</SelectItem>
            <SelectItem value="email">Email Campaign</SelectItem>
            <SelectItem value="product">Product Description</SelectItem>
            <SelectItem value="ad">Ad Copy</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md">
          <CardContent className="py-12 text-center">
            <p className="text-sm text-muted-foreground">
              {history.length === 0 ? 'No content generated yet. Create your first piece to see it here.' : 'No results match your filters.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <ScrollArea className="max-h-[600px]">
          <div className="space-y-3 pr-2">
            {filtered.map((item) => {
              const Icon = TYPE_ICONS[item.contentType] ?? FiFileText
              return (
                <Card
                  key={item.id}
                  className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setViewItem(item)}
                >
                  <CardContent className="p-4 flex items-center gap-4">
                    <Checkbox
                      checked={selectedIds.includes(item.id)}
                      onCheckedChange={() => toggleSelect(item.id)}
                      onClick={(e) => e.stopPropagation()}
                      className="flex-shrink-0"
                    />
                    <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{item.headline}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">{TYPE_LABELS[item.contentType] ?? item.contentType}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <Badge className={`text-xs rounded-lg ${scoreColor(item.seoScore)}`} variant="secondary">
                      SEO: {item.seoScore}
                    </Badge>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </ScrollArea>
      )}

      <Dialog open={!!viewItem} onOpenChange={() => setViewItem(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto rounded-[0.875rem]">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold tracking-tight pr-8">{viewItem?.headline ?? 'Content Details'}</DialogTitle>
          </DialogHeader>
          <Separator />
          <div className="space-y-3 py-2">
            <div className="flex gap-2 flex-wrap">
              <Badge variant="secondary" className="rounded-lg text-xs">{TYPE_LABELS[viewItem?.contentType ?? ''] ?? viewItem?.contentType}</Badge>
              <Badge variant="secondary" className="rounded-lg text-xs">{viewItem?.tone}</Badge>
              <Badge className={`rounded-lg text-xs ${scoreColor(viewItem?.seoScore ?? 0)}`} variant="secondary">
                SEO: {viewItem?.seoScore ?? 0}
              </Badge>
            </div>
            <div className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{viewItem?.content}</div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
