'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { formatDate } from '@/lib/utils'
import {
  FileText,
  CheckCircle2,
  Target,
  ListChecks,
  BarChart3,
  Users,
  Share2,
  ChevronLeft,
  Copy,
  Check,
  ExternalLink,
  Calendar,
  User,
  Brain,
  Trash2,
} from 'lucide-react'
import type { Analysis } from '@/lib/supabase'

type ActionItem = {
  task: string
  assignee: string | null
  due_date: string | null
}

type SpeakerHighlight = {
  speaker: string
  key_points: string[]
}

export default function AnalysisPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [isPublic, setIsPublic] = useState(false)

  useEffect(() => {
    async function fetchAnalysis() {
      try {
        const res = await fetch(`/api/analyses/${id}`)
        const data = await res.json()
        if (res.ok && data.analysis) {
          setAnalysis(data.analysis)
          setIsPublic(data.analysis.is_public)
        }
      } finally {
        setLoading(false)
      }
    }
    fetchAnalysis()
  }, [id])

  async function handleCopyLink() {
    const url = `${window.location.origin}/shared/${analysis?.share_token}`
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function handleTogglePublic() {
    setSharing(true)
    const newPublic = !isPublic
    try {
      await fetch(`/api/analyses/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_public: newPublic }),
      })
      setIsPublic(newPublic)
    } finally {
      setSharing(false)
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this analysis? This cannot be undone.')) return
    await fetch(`/api/analyses/${id}`, { method: 'DELETE' })
    router.push('/dashboard')
  }

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/3" />
            <div className="h-4 bg-gray-100 rounded w-1/2" />
            <div className="h-40 bg-gray-100 rounded-xl mt-6" />
            <div className="h-40 bg-gray-100 rounded-xl" />
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (!analysis) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-16 text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Analysis not found</h2>
          <p className="text-gray-500 mb-6">This analysis may have been deleted.</p>
          <Button onClick={() => router.push('/dashboard')} variant="secondary">
            Back to Dashboard
          </Button>
        </main>
        <Footer />
      </div>
    )
  }

  const actionItems = (analysis.action_items as unknown as ActionItem[]) ?? []
  const keyDecisions = (analysis.key_decisions as unknown as string[]) ?? []
  const importantTopics = (analysis.important_topics as unknown as string[]) ?? []
  const followUpTasks = (analysis.follow_up_tasks as unknown as string[]) ?? []
  const speakerHighlights = (analysis.speaker_highlights as unknown as SpeakerHighlight[]) ?? []

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-8">

        {/* Back + Actions */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => router.push('/dashboard')}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
          <div className="flex items-center gap-2">
            {isPublic && (
              <Button
                size="sm"
                variant="secondary"
                onClick={handleCopyLink}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied!' : 'Copy link'}
              </Button>
            )}
            <Button
              size="sm"
              variant="secondary"
              loading={sharing}
              onClick={handleTogglePublic}
            >
              <Share2 className="w-3.5 h-3.5" />
              {isPublic ? 'Make private' : 'Share'}
            </Button>
            <button
              onClick={handleDelete}
              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete analysis"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Title + Meta */}
        <div className="mb-8">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <Brain className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">{analysis.title}</h1>
              <div className="flex items-center gap-3 text-sm text-gray-500">
                <span>{formatDate(analysis.created_at)}</span>
                <span>·</span>
                <span>{analysis.transcript_length} words</span>
                {analysis.processing_time_ms && (
                  <>
                    <span>·</span>
                    <span>Analyzed in {(analysis.processing_time_ms / 1000).toFixed(1)}s</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Summary */}
          {analysis.summary && (
            <InsightSection icon={FileText} title="Meeting Summary" color="blue">
              <p className="text-gray-700 leading-relaxed">{analysis.summary}</p>
            </InsightSection>
          )}

          {/* Key Decisions */}
          {keyDecisions.length > 0 && (
            <InsightSection icon={CheckCircle2} title="Key Decisions" color="green">
              <ul className="space-y-2">
                {keyDecisions.map((decision, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 text-sm">{decision}</span>
                  </li>
                ))}
              </ul>
            </InsightSection>
          )}

          {/* Action Items */}
          {actionItems.length > 0 && (
            <InsightSection icon={Target} title="Action Items" color="orange">
              <div className="space-y-3">
                {actionItems.map((item, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg">
                    <Target className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800">{item.task}</p>
                      <div className="flex items-center gap-3 mt-1">
                        {item.assignee && (
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <User className="w-3 h-3" />
                            <span>{item.assignee}</span>
                          </div>
                        )}
                        {item.due_date && (
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Calendar className="w-3 h-3" />
                            <span>{item.due_date}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </InsightSection>
          )}

          {/* Important Topics */}
          {importantTopics.length > 0 && (
            <InsightSection icon={BarChart3} title="Important Topics" color="purple">
              <ul className="space-y-2">
                {importantTopics.map((topic, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-2 flex-shrink-0" />
                    <span className="text-gray-700 text-sm">{topic}</span>
                  </li>
                ))}
              </ul>
            </InsightSection>
          )}

          {/* Follow-Up Tasks */}
          {followUpTasks.length > 0 && (
            <InsightSection icon={ListChecks} title="Follow-Up Tasks" color="teal">
              <ul className="space-y-2">
                {followUpTasks.map((task, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <ListChecks className="w-4 h-4 text-teal-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 text-sm">{task}</span>
                  </li>
                ))}
              </ul>
            </InsightSection>
          )}

          {/* Speaker Highlights */}
          {speakerHighlights.length > 0 && (
            <InsightSection icon={Users} title="Speaker Highlights" color="indigo">
              <div className="space-y-4">
                {speakerHighlights.map((speaker, i) => (
                  <div key={i}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center">
                        <User className="w-3 h-3 text-indigo-600" />
                      </div>
                      <span className="font-medium text-gray-900 text-sm">{speaker.speaker}</span>
                    </div>
                    <ul className="ml-8 space-y-1">
                      {speaker.key_points.map((point, j) => (
                        <li key={j} className="flex items-start gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-indigo-300 mt-2 flex-shrink-0" />
                          <span className="text-gray-600 text-sm">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </InsightSection>
          )}
        </div>

        {/* Share footer */}
        <div className="mt-10 pt-6 border-t border-gray-200 flex items-center justify-between">
          <p className="text-xs text-gray-400">
            Generated with{' '}
            <a href="/" className="text-blue-500 hover:underline">
              MeetingInsight AI
            </a>
          </p>
          {isPublic && analysis.share_token && (
            <a
              href={`/shared/${analysis.share_token}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline"
            >
              <ExternalLink className="w-3 h-3" />
              Public link
            </a>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}

type ColorKey = 'blue' | 'green' | 'orange' | 'purple' | 'teal' | 'indigo'

function InsightSection({
  icon: Icon,
  title,
  color,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  color: ColorKey
  children: React.ReactNode
}) {
  const colorMap: Record<ColorKey, string> = {
    blue: 'bg-blue-50 border-blue-100 text-blue-600',
    green: 'bg-green-50 border-green-100 text-green-600',
    orange: 'bg-orange-50 border-orange-100 text-orange-600',
    purple: 'bg-purple-50 border-purple-100 text-purple-600',
    teal: 'bg-teal-50 border-teal-100 text-teal-600',
    indigo: 'bg-indigo-50 border-indigo-100 text-indigo-600',
  }

  const headerColors: Record<ColorKey, string> = {
    blue: 'text-blue-600 bg-blue-100',
    green: 'text-green-600 bg-green-100',
    orange: 'text-orange-600 bg-orange-100',
    purple: 'text-purple-600 bg-purple-100',
    teal: 'text-teal-600 bg-teal-100',
    indigo: 'text-indigo-600 bg-indigo-100',
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-3">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${headerColors[color]}`}>
          <Icon className="w-4 h-4" />
        </div>
        <h2 className="font-semibold text-gray-900">{title}</h2>
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  )
}
