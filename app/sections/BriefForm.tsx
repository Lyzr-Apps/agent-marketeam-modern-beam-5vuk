'use client'

import React, { useState } from 'react'
import { FiSend, FiX, FiPlus } from 'react-icons/fi'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { ContentType } from './ContentTypeSelector'

export interface FormData {
  topic: string
  audience: string
  tone: string
  keyPoints: string
  keywords: string[]
  subjectLine: string
}

interface BriefFormProps {
  formData: FormData
  onFormChange: (data: FormData) => void
  contentType: ContentType
  isGenerating: boolean
  onGenerate: () => void
}

const TONES = ['Professional', 'Casual', 'Persuasive', 'Witty', 'Authoritative']

export default function BriefForm({ formData, onFormChange, contentType, isGenerating, onGenerate }: BriefFormProps) {
  const [keywordInput, setKeywordInput] = useState('')

  const updateField = (field: keyof FormData, value: string | string[]) => {
    onFormChange({ ...formData, [field]: value })
  }

  const addKeyword = () => {
    const trimmed = keywordInput.trim()
    if (trimmed && !formData.keywords.includes(trimmed)) {
      updateField('keywords', [...formData.keywords, trimmed])
      setKeywordInput('')
    }
  }

  const removeKeyword = (kw: string) => {
    updateField('keywords', formData.keywords.filter((k) => k !== kw))
  }

  const handleKeywordKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addKeyword()
    }
  }

  const charCount = contentType === 'social' ? (formData.keyPoints?.length ?? 0) : 0

  return (
    <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold tracking-tight">Content Brief</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="topic" className="text-sm font-medium">Topic / Subject</Label>
          <Input
            id="topic"
            placeholder="Enter your content topic..."
            value={formData.topic}
            onChange={(e) => updateField('topic', e.target.value)}
            className="rounded-xl bg-white/60"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="audience" className="text-sm font-medium">Target Audience</Label>
          <Input
            id="audience"
            placeholder="Who is your target audience?"
            value={formData.audience}
            onChange={(e) => updateField('audience', e.target.value)}
            className="rounded-xl bg-white/60"
          />
        </div>

        {contentType === 'email' && (
          <div className="space-y-2">
            <Label htmlFor="subjectLine" className="text-sm font-medium">Email Subject Line</Label>
            <Input
              id="subjectLine"
              placeholder="Enter email subject line..."
              value={formData.subjectLine}
              onChange={(e) => updateField('subjectLine', e.target.value)}
              className="rounded-xl bg-white/60"
            />
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="tone" className="text-sm font-medium">Tone</Label>
          <Select value={formData.tone} onValueChange={(val) => updateField('tone', val)}>
            <SelectTrigger className="rounded-xl bg-white/60">
              <SelectValue placeholder="Select tone..." />
            </SelectTrigger>
            <SelectContent>
              {TONES.map((tone) => (
                <SelectItem key={tone} value={tone.toLowerCase()}>{tone}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label htmlFor="keyPoints" className="text-sm font-medium">Key Points</Label>
            {contentType === 'social' && (
              <span className={`text-xs ${charCount > 280 ? 'text-destructive' : 'text-muted-foreground'}`}>
                {charCount}/280
              </span>
            )}
          </div>
          <Textarea
            id="keyPoints"
            placeholder="List key points to cover..."
            value={formData.keyPoints}
            onChange={(e) => updateField('keyPoints', e.target.value)}
            rows={4}
            className="rounded-xl bg-white/60 resize-none"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Keywords</Label>
          <div className="flex gap-2">
            <Input
              placeholder="Add keyword..."
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              onKeyDown={handleKeywordKeyDown}
              className="rounded-xl bg-white/60 flex-1"
            />
            <Button type="button" variant="outline" size="icon" onClick={addKeyword} className="rounded-xl flex-shrink-0">
              <FiPlus className="h-4 w-4" />
            </Button>
          </div>
          {formData.keywords.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {formData.keywords.map((kw) => (
                <Badge key={kw} variant="secondary" className="pl-3 pr-1 py-1 rounded-lg gap-1 text-xs">
                  {kw}
                  <button onClick={() => removeKeyword(kw)} className="ml-1 hover:text-destructive transition-colors">
                    <FiX className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>

        <Button
          onClick={onGenerate}
          disabled={isGenerating || !formData.topic.trim()}
          className="w-full rounded-xl h-11 text-sm font-semibold gap-2"
        >
          {isGenerating ? (
            <>
              <span className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <FiSend className="h-4 w-4" />
              Generate Content
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
