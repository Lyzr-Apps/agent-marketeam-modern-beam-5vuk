'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'

import Sidebar from './sections/Sidebar'
import ContentTypeSelector from './sections/ContentTypeSelector'
import type { ContentType } from './sections/ContentTypeSelector'
import BriefForm from './sections/BriefForm'
import type { FormData } from './sections/BriefForm'
import ContentOutput from './sections/ContentOutput'
import type { ContentResult } from './sections/ContentOutput'
import GraphicsSection from './sections/GraphicsSection'
import type { GraphicsResult } from './sections/GraphicsSection'
import ContentHistory from './sections/ContentHistory'
import type { HistoryItem } from './sections/ContentHistory'

const CONTENT_AGENT_ID = '69a27672d6fa89687c20af4e'
const GRAPHICS_AGENT_ID = '69a27683d6fa89687c20af50'

const SAMPLE_CONTENT: ContentResult = {
  headline: 'The Future of AI in Digital Marketing: 5 Trends to Watch',
  content: '## Introduction\n\nArtificial intelligence is reshaping digital marketing at an unprecedented pace. From personalized content to predictive analytics, AI tools are empowering marketers to achieve more with less effort.\n\n### 1. Hyper-Personalization at Scale\n\nAI algorithms can analyze user behavior across thousands of data points to deliver **truly personalized experiences**. This goes beyond simple name insertion.\n\n### 2. Predictive Content Performance\n\nMachine learning models can now predict how content will perform **before publication**.\n\n### 3. Automated Content Generation\n\nAI-powered tools can generate first drafts, social media posts, and product descriptions in seconds.\n\n### 4. Voice Search Optimization\n\nWith voice assistants becoming ubiquitous, optimizing for **conversational queries** is essential.\n\n### 5. Real-Time Campaign Optimization\n\nAI enables continuous A/B testing and budget reallocation across channels.',
  content_type: 'Blog Post',
  tone: 'Professional',
  word_count: 187,
  seo_score: 82,
  readability_score: 74,
  readability_grade: 'Grade 8',
  primary_keywords: 'AI marketing, digital marketing trends, marketing automation',
  secondary_keywords: 'personalization, predictive analytics, content generation',
  keyword_density: '2.4% primary, 1.8% secondary',
  meta_description: 'Discover 5 transformative AI trends reshaping digital marketing in 2025. Learn how hyper-personalization, predictive content, and automation can boost your ROI.',
  heading_analysis: '- H2: Introduction (good)\n- H3: 5 subheadings covering key topics\n- Structure follows best practices',
  optimization_suggestions: '- Add internal links to related content\n- Include data or statistics to support each trend\n- Add a comparison table for AI marketing tools\n- Increase word count to 1500+\n- Add image alt text for visual assets',
  top_priorities: '1. Expand content to 1500+ words for comprehensive coverage\n2. Add statistical evidence and case studies\n3. Include a strong call-to-action with lead magnet',
  cta: 'Download our free AI Marketing Playbook to stay ahead of the curve.',
  hashtags: '#AIMarketing #DigitalMarketing #MarketingTrends #ContentStrategy #MarTech',
}

const SAMPLE_GRAPHICS: GraphicsResult = {
  image_description: 'A minimalist hero banner featuring abstract neural network patterns in warm orange and coral tones, with a modern sans-serif headline area overlay.',
  usage_suggestions: 'Ideal for blog post headers, social media cover images, or newsletter banners.',
  visual_style: 'Minimalist gradient with geometric accents, sunset color palette',
  imageUrl: 'https://placehold.co/800x400/F97316/FFF?text=AI+Marketing+Trends',
}

function safeExtract(result: any): any {
  if (!result) return {}
  if (result.response && typeof result.response === 'object' && result.response.result) {
    return result.response.result
  }
  if (result.result && typeof result.result === 'object') {
    return result.result
  }
  return result
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function Page() {
  const [currentView, setCurrentView] = useState<'studio' | 'history'>('studio')
  const [contentType, setContentType] = useState<ContentType>('blog')
  const [formData, setFormData] = useState<FormData>({
    topic: '', audience: '', tone: 'professional', keyPoints: '', keywords: [], subjectLine: '',
  })
  const [contentResult, setContentResult] = useState<ContentResult | null>(null)
  const [graphicsResult, setGraphicsResult] = useState<GraphicsResult | null>(null)
  const [isGeneratingContent, setIsGeneratingContent] = useState(false)
  const [isGeneratingGraphic, setIsGeneratingGraphic] = useState(false)
  const [contentError, setContentError] = useState<string | null>(null)
  const [graphicsError, setGraphicsError] = useState<string | null>(null)
  const [visualPrompt, setVisualPrompt] = useState('')
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [sampleMode, setSampleMode] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [showSeoPanel, setShowSeoPanel] = useState(true)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  useEffect(() => {
    try {
      const stored = localStorage.getItem('mcc-history')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) setHistory(parsed)
      }
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    try { localStorage.setItem('mcc-history', JSON.stringify(history)) } catch { /* ignore */ }
  }, [history])

  useEffect(() => {
    if (sampleMode) {
      setContentResult(SAMPLE_CONTENT)
      setGraphicsResult(SAMPLE_GRAPHICS)
      setFormData({
        topic: 'AI in Digital Marketing', audience: 'Marketing professionals and CMOs',
        tone: 'professional', keyPoints: '- Hyper-personalization\n- Predictive analytics\n- Content automation\n- Voice search\n- Real-time optimization',
        keywords: ['AI marketing', 'digital trends', 'marketing automation'], subjectLine: '',
      })
    } else {
      setContentResult(null)
      setGraphicsResult(null)
      setFormData({ topic: '', audience: '', tone: 'professional', keyPoints: '', keywords: [], subjectLine: '' })
    }
  }, [sampleMode])

  const handleGenerateContent = useCallback(async () => {
    if (!formData.topic.trim()) return
    setIsGeneratingContent(true)
    setContentError(null)
    setActiveAgentId(CONTENT_AGENT_ID)

    const typeLabels: Record<string, string> = {
      blog: 'Blog Post', social: 'Social Media Post', email: 'Email Campaign',
      product: 'Product Description', ad: 'Ad Copy',
    }
    const message = [
      `Content Type: ${typeLabels[contentType] ?? contentType}`,
      `Topic: ${formData.topic}`,
      formData.audience ? `Target Audience: ${formData.audience}` : '',
      `Tone: ${formData.tone}`,
      formData.keyPoints ? `Key Points: ${formData.keyPoints}` : '',
      formData.keywords.length > 0 ? `Keywords: ${formData.keywords.join(', ')}` : '',
      contentType === 'email' && formData.subjectLine ? `Subject Line: ${formData.subjectLine}` : '',
    ].filter(Boolean).join('\n')

    try {
      const result = await callAIAgent(message, CONTENT_AGENT_ID)
      if (result.success) {
        const data = safeExtract(result.response?.result)
        const parsed: ContentResult = {
          headline: data?.headline ?? '',
          content: data?.content ?? '',
          content_type: data?.content_type ?? typeLabels[contentType],
          tone: data?.tone ?? formData.tone,
          word_count: typeof data?.word_count === 'number' ? data.word_count : 0,
          seo_score: typeof data?.seo_score === 'number' ? data.seo_score : 0,
          readability_score: typeof data?.readability_score === 'number' ? data.readability_score : 0,
          readability_grade: data?.readability_grade ?? '',
          primary_keywords: data?.primary_keywords ?? '',
          secondary_keywords: data?.secondary_keywords ?? '',
          keyword_density: data?.keyword_density ?? '',
          meta_description: data?.meta_description ?? '',
          heading_analysis: data?.heading_analysis ?? '',
          optimization_suggestions: data?.optimization_suggestions ?? '',
          top_priorities: data?.top_priorities ?? '',
          cta: data?.cta ?? '',
          hashtags: data?.hashtags ?? '',
        }
        setContentResult(parsed)
        const historyEntry: HistoryItem = {
          id: Date.now().toString(),
          headline: parsed.headline || formData.topic,
          content: parsed.content || '',
          contentType,
          seoScore: parsed.seo_score ?? 0,
          createdAt: new Date().toISOString(),
          tone: parsed.tone || formData.tone,
        }
        setHistory((prev) => [historyEntry, ...prev])
      } else {
        setContentError(result.error ?? 'Failed to generate content. Please try again.')
      }
    } catch (err) {
      setContentError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setIsGeneratingContent(false)
      setActiveAgentId(null)
    }
  }, [formData, contentType])

  const handleGenerateGraphic = useCallback(async () => {
    if (!visualPrompt.trim()) return
    setIsGeneratingGraphic(true)
    setGraphicsError(null)
    setActiveAgentId(GRAPHICS_AGENT_ID)

    const message = [
      contentResult?.headline ? `Content Context: ${contentResult.headline}` : `Topic: ${formData.topic || 'Marketing visual'}`,
      `Visual Direction: ${visualPrompt}`,
      `Content Type: ${contentType}`,
    ].join('\n')

    try {
      const result = await callAIAgent(message, GRAPHICS_AGENT_ID)
      if (result.success) {
        const data = safeExtract(result.response?.result)
        const images = result?.module_outputs?.artifact_files
        const imageUrl = Array.isArray(images) && images.length > 0 ? images[0]?.file_url ?? '' : ''
        setGraphicsResult({
          image_description: data?.image_description ?? '',
          usage_suggestions: data?.usage_suggestions ?? '',
          visual_style: data?.visual_style ?? '',
          imageUrl,
        })
      } else {
        setGraphicsError(result.error ?? 'Failed to generate graphic. Please try again.')
      }
    } catch (err) {
      setGraphicsError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setIsGeneratingGraphic(false)
      setActiveAgentId(null)
    }
  }, [visualPrompt, contentResult, formData.topic, contentType])

  const handleDeleteHistory = (ids: string[]) => {
    setHistory((prev) => prev.filter((item) => !ids.includes(item.id)))
  }

  const seoScore = contentResult?.seo_score ?? 0
  const readScore = contentResult?.readability_score ?? 0
  const scoreColor = (s: number) => s >= 70 ? 'text-green-600' : s >= 50 ? 'text-yellow-600' : 'text-red-500'

  const agents = [
    { id: CONTENT_AGENT_ID, name: 'Content Manager', purpose: 'Content generation & SEO' },
    { id: GRAPHICS_AGENT_ID, name: 'Graphics Generator', purpose: 'Visual asset creation' },
  ]

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground">
        <div className="flex h-screen overflow-hidden">
          <Sidebar
            currentView={currentView}
            onViewChange={setCurrentView}
            mobileOpen={mobileMenuOpen}
            onMobileToggle={() => setMobileMenuOpen((p) => !p)}
          />

          <main className="flex-1 overflow-y-auto">
            <div className="p-6 lg:p-8 max-w-5xl mx-auto">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-foreground lg:pl-0 pl-10">
                    {currentView === 'studio' ? 'Content Studio' : 'Content History'}
                  </h1>
                  <p className="text-sm text-muted-foreground mt-1">
                    {currentView === 'studio' ? 'Create optimized content powered by AI' : 'Browse and manage your generated content'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground">Sample Data</Label>
                  <Switch id="sample-toggle" checked={sampleMode} onCheckedChange={setSampleMode} />
                </div>
              </div>

              {currentView === 'studio' ? (
                <div className="flex gap-6">
                  <div className="flex-1 min-w-0 space-y-6">
                    <ContentTypeSelector selected={contentType} onSelect={setContentType} />
                    <BriefForm
                      formData={formData}
                      onFormChange={setFormData}
                      contentType={contentType}
                      isGenerating={isGeneratingContent}
                      onGenerate={handleGenerateContent}
                    />
                    <ContentOutput
                      result={contentResult}
                      isGenerating={isGeneratingContent}
                      onRegenerate={handleGenerateContent}
                      error={contentError}
                    />
                    <GraphicsSection
                      result={graphicsResult}
                      isGenerating={isGeneratingGraphic}
                      prompt={visualPrompt}
                      onPromptChange={setVisualPrompt}
                      onGenerate={handleGenerateGraphic}
                      error={graphicsError}
                    />
                  </div>

                  <div className={`hidden lg:block transition-all duration-300 ${showSeoPanel ? 'w-[280px]' : 'w-8'}`}>
                    <div className="sticky top-6">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setShowSeoPanel((p) => !p)}
                        className="mb-2 rounded-xl w-8 h-8"
                      >
                        {showSeoPanel ? <FiChevronRight className="h-4 w-4" /> : <FiChevronLeft className="h-4 w-4" />}
                      </Button>

                      {showSeoPanel && (
                        <Card className="backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-md">
                          <CardContent className="p-5 space-y-5">
                            <h3 className="text-sm font-semibold tracking-tight">SEO Insights</h3>

                            {contentResult ? (
                              <>
                                <div className="text-center p-4 bg-white/60 rounded-xl">
                                  <span className={`text-4xl font-bold ${scoreColor(seoScore)}`}>{seoScore}</span>
                                  <p className="text-xs text-muted-foreground mt-1">SEO Score</p>
                                </div>

                                <div className="text-center p-3 bg-white/60 rounded-xl">
                                  <span className={`text-2xl font-bold ${scoreColor(readScore)}`}>{readScore}</span>
                                  <p className="text-xs text-muted-foreground mt-1">Readability</p>
                                  {contentResult.readability_grade && (
                                    <Badge variant="secondary" className="text-xs mt-1 rounded-lg">{contentResult.readability_grade}</Badge>
                                  )}
                                </div>

                                {contentResult.keyword_density && (
                                  <div>
                                    <h4 className="text-xs font-medium text-muted-foreground mb-1">Keyword Density</h4>
                                    <p className="text-sm">{contentResult.keyword_density}</p>
                                  </div>
                                )}

                                {contentResult.top_priorities && (
                                  <div>
                                    <h4 className="text-xs font-medium text-muted-foreground mb-2">Top Priorities</h4>
                                    <div className="space-y-2">
                                      {contentResult.top_priorities.split('\n').filter(Boolean).slice(0, 3).map((line, i) => (
                                        <div key={i} className="flex items-start gap-2">
                                          <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                                            <span className="text-xs font-semibold text-primary">{i + 1}</span>
                                          </div>
                                          <p className="text-xs text-foreground leading-relaxed">{line.replace(/^\d+\.\s*/, '')}</p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </>
                            ) : (
                              <p className="text-xs text-muted-foreground text-center py-4">Generate content to see SEO insights here.</p>
                            )}
                          </CardContent>
                        </Card>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <ContentHistory history={history} onDelete={handleDeleteHistory} />
              )}

              <Card className="mt-8 backdrop-blur-[16px] bg-white/75 border border-white/[0.18] rounded-[0.875rem] shadow-sm">
                <CardContent className="p-4">
                  <h4 className="text-xs font-medium text-muted-foreground mb-3">AI Agents</h4>
                  <div className="flex flex-wrap gap-4">
                    {agents.map((agent) => (
                      <div key={agent.id} className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${activeAgentId === agent.id ? 'bg-primary animate-pulse' : 'bg-green-500'}`} />
                        <span className="text-xs font-medium text-foreground">{agent.name}</span>
                        <span className="text-xs text-muted-foreground">- {agent.purpose}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
