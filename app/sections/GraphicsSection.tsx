'use client'

import React from 'react'
import { FiImage, FiDownload } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'

export interface GraphicsResult {
  image_description?: string
  usage_suggestions?: string
  visual_style?: string
  imageUrl?: string
}

interface GraphicsSectionProps {
  result: GraphicsResult | null
  isGenerating: boolean
  prompt: string
  onPromptChange: (val: string) => void
  onGenerate: () => void
  error: string | null
}

export default function GraphicsSection({ result, isGenerating, prompt, onPromptChange, onGenerate, error }: GraphicsSectionProps) {
  const handleDownload = () => {
    if (!result?.imageUrl) return
    const a = document.createElement('a')
    a.href = result.imageUrl
    a.download = 'generated-graphic.png'
    a.target = '_blank'
    a.click()
  }

  return (
    <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold tracking-tight">Generate Visual Asset</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="visual-prompt" className="text-sm font-medium">Visual Direction</Label>
          <div className="flex gap-2">
            <Input
              id="visual-prompt"
              placeholder="Describe the visual you want, e.g., 'minimalist blog header about AI trends'"
              value={prompt}
              onChange={(e) => onPromptChange(e.target.value)}
              className="rounded-xl bg-white/60 flex-1"
            />
            <Button
              variant="outline"
              onClick={onGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="rounded-xl gap-2 flex-shrink-0"
            >
              {isGenerating ? (
                <span className="h-4 w-4 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
              ) : (
                <FiImage className="h-4 w-4" />
              )}
              {isGenerating ? 'Creating...' : 'Generate Graphic'}
            </Button>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-destructive/5 border border-destructive/20 rounded-xl">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {isGenerating && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="h-4 w-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              <p className="text-sm text-muted-foreground">Creating your visual...</p>
            </div>
            <Skeleton className="w-full aspect-video rounded-xl" />
          </div>
        )}

        {!isGenerating && result && (
          <div className="space-y-4">
            {result.imageUrl && (
              <div className="relative group">
                <img
                  src={result.imageUrl}
                  alt={result.image_description ?? 'Generated graphic'}
                  className="w-full rounded-xl border border-border shadow-sm"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleDownload}
                  className="absolute top-3 right-3 rounded-lg gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <FiDownload className="h-3.5 w-3.5" /> Download
                </Button>
              </div>
            )}

            {result.image_description && (
              <div className="space-y-1">
                <h4 className="text-xs font-medium text-muted-foreground">Description</h4>
                <p className="text-sm text-foreground">{result.image_description}</p>
              </div>
            )}

            {result.visual_style && (
              <div className="space-y-1">
                <h4 className="text-xs font-medium text-muted-foreground">Visual Style</h4>
                <p className="text-sm text-foreground">{result.visual_style}</p>
              </div>
            )}

            {result.usage_suggestions && (
              <div className="space-y-1">
                <h4 className="text-xs font-medium text-muted-foreground">Usage Suggestions</h4>
                <p className="text-sm text-foreground">{result.usage_suggestions}</p>
              </div>
            )}
          </div>
        )}

        {!isGenerating && !result && !error && (
          <div className="py-8 text-center">
            <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-3">
              <FiImage className="h-7 w-7 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">Enter a visual direction above to generate a graphic for your content.</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
