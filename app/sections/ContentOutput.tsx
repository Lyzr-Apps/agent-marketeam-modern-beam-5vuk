'use client'

import React from 'react'
import { FiCopy, FiRefreshCw, FiDownload, FiFileText, FiCheck } from 'react-icons/fi'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'

export interface ContentResult {
  headline?: string
  content?: string
  content_type?: string
  tone?: string
  word_count?: number
  seo_score?: number
  readability_score?: number
  readability_grade?: string
  primary_keywords?: string
  secondary_keywords?: string
  keyword_density?: string
  meta_description?: string
  heading_analysis?: string
  optimization_suggestions?: string
  top_priorities?: string
  cta?: string
  hashtags?: string
}

interface ContentOutputProps {
  result: ContentResult | null
  isGenerating: boolean
  onRegenerate: () => void
  error: string | null
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function ScoreCircle({ score, label }: { score: number; label: string }) {
  const color = score >= 70 ? 'text-green-600' : score >= 50 ? 'text-yellow-600' : 'text-red-500'
  const bgColor = score >= 70 ? 'bg-green-50' : score >= 50 ? 'bg-yellow-50' : 'bg-red-50'
  return (
    <div className={`flex flex-col items-center p-4 rounded-xl ${bgColor}`}>
      <span className={`text-3xl font-bold ${color}`}>{score}</span>
      <span className="text-xs text-muted-foreground mt-1">{label}</span>
    </div>
  )
}

function TagChips({ text, label }: { text: string; label: string }) {
  if (!text) return null
  const tags = text.split(',').map(t => t.trim()).filter(Boolean)
  if (tags.length === 0) return null
  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium text-muted-foreground">{label}</h4>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag, i) => (
          <Badge key={i} variant="secondary" className="text-xs rounded-lg">{tag}</Badge>
        ))}
      </div>
    </div>
  )
}

export default function ContentOutput({ result, isGenerating, onRegenerate, error }: ContentOutputProps) {
  const [copied, setCopied] = React.useState(false)

  const handleCopy = async () => {
    const text = `${result?.headline ?? ''}\n\n${result?.content ?? ''}`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* fallback */ }
  }

  const handleDownload = () => {
    const text = `${result?.headline ?? ''}\n\n${result?.content ?? ''}\n\nCTA: ${result?.cta ?? ''}\nHashtags: ${result?.hashtags ?? ''}`
    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${(result?.headline ?? 'content').slice(0, 30).replace(/\s+/g, '_')}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (isGenerating) {
    return (
      <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-3">
            <span className="h-5 w-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
            <p className="text-sm font-medium text-muted-foreground">Crafting your content...</p>
          </div>
          <Skeleton className="h-6 w-3/4 rounded-lg" />
          <Skeleton className="h-4 w-full rounded-lg" />
          <Skeleton className="h-4 w-5/6 rounded-lg" />
          <Skeleton className="h-4 w-full rounded-lg" />
          <Skeleton className="h-4 w-2/3 rounded-lg" />
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="backdrop-blur-[16px] bg-white/75 border border-destructive/30 rounded-[0.875rem] shadow-md">
        <CardContent className="p-6">
          <p className="text-sm text-destructive font-medium">{error}</p>
          <Button variant="outline" size="sm" onClick={onRegenerate} className="mt-3 rounded-xl gap-2">
            <FiRefreshCw className="h-3 w-3" /> Try Again
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (!result) {
    return (
      <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md">
        <CardContent className="p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-4">
            <FiFileText className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold text-foreground mb-2">Ready to Create</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto">Select a content type and fill in your brief to get started. AI will generate optimized content with SEO insights.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md">
      <Tabs defaultValue="content" className="w-full">
        <div className="px-6 pt-4 pb-0 flex items-center justify-between">
          <TabsList className="rounded-xl">
            <TabsTrigger value="content" className="rounded-lg text-sm">Content</TabsTrigger>
            <TabsTrigger value="seo" className="rounded-lg text-sm">SEO Report</TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={handleCopy} className="rounded-lg gap-1.5 text-xs">
              {copied ? <FiCheck className="h-3.5 w-3.5" /> : <FiCopy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
            <Button variant="ghost" size="sm" onClick={onRegenerate} className="rounded-lg gap-1.5 text-xs">
              <FiRefreshCw className="h-3.5 w-3.5" /> Regenerate
            </Button>
            <Button variant="ghost" size="sm" onClick={handleDownload} className="rounded-lg gap-1.5 text-xs">
              <FiDownload className="h-3.5 w-3.5" /> Download
            </Button>
          </div>
        </div>

        <TabsContent value="content" className="p-6 pt-4">
          <ScrollArea className="max-h-[500px]">
            <div className="space-y-4 pr-4">
              {result.headline && (
                <h2 className="text-xl font-bold tracking-tight text-foreground">{result.headline}</h2>
              )}
              {result.word_count != null && (
                <Badge variant="secondary" className="text-xs rounded-lg">
                  {result.word_count} words
                </Badge>
              )}
              {result.content && (
                <div className="text-foreground">{renderMarkdown(result.content)}</div>
              )}
              {result.cta && (
                <div className="mt-4 p-3 bg-primary/5 border border-primary/10 rounded-xl">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Call to Action</p>
                  <p className="text-sm font-medium text-foreground">{result.cta}</p>
                </div>
              )}
              {result.hashtags && (
                <div className="mt-3">
                  <p className="text-xs font-medium text-muted-foreground mb-2">Hashtags</p>
                  <p className="text-sm text-primary">{result.hashtags}</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="seo" className="p-6 pt-4">
          <ScrollArea className="max-h-[500px]">
            <div className="space-y-6 pr-4">
              <div className="grid grid-cols-2 gap-4">
                <ScoreCircle score={result.seo_score ?? 0} label="SEO Score" />
                <ScoreCircle score={result.readability_score ?? 0} label="Readability" />
              </div>

              {result.readability_grade && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Readability Grade:</span>
                  <Badge variant="outline" className="rounded-lg">{result.readability_grade}</Badge>
                </div>
              )}

              <TagChips text={result.primary_keywords ?? ''} label="Primary Keywords" />
              <TagChips text={result.secondary_keywords ?? ''} label="Secondary Keywords" />

              {result.keyword_density && (
                <div className="space-y-1">
                  <h4 className="text-sm font-medium text-muted-foreground">Keyword Density</h4>
                  <p className="text-sm">{result.keyword_density}</p>
                </div>
              )}

              {result.meta_description && (
                <div className="space-y-1">
                  <h4 className="text-sm font-medium text-muted-foreground">Meta Description</h4>
                  <div className="p-3 bg-white/60 rounded-xl border border-border">
                    <p className="text-sm">{result.meta_description}</p>
                  </div>
                </div>
              )}

              {result.heading_analysis && (
                <div className="space-y-1">
                  <h4 className="text-sm font-medium text-muted-foreground">Heading Analysis</h4>
                  <div className="text-sm">{renderMarkdown(result.heading_analysis)}</div>
                </div>
              )}

              {result.optimization_suggestions && (
                <div className="space-y-1">
                  <h4 className="text-sm font-medium text-muted-foreground">Optimization Suggestions</h4>
                  <div className="text-sm">{renderMarkdown(result.optimization_suggestions)}</div>
                </div>
              )}

              {result.top_priorities && (
                <div className="space-y-1">
                  <h4 className="text-sm font-medium text-muted-foreground">Top Priorities</h4>
                  <div className="text-sm">{renderMarkdown(result.top_priorities)}</div>
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </Card>
  )
}
