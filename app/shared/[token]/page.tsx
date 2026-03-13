import { notFound } from 'next/navigation'
import { supabaseAdmin } from '@/lib/supabase'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'
import {
  Brain,
  FileText,
  CheckCircle2,
  Target,
  ListChecks,
  BarChart3,
  Users,
  User,
  Calendar,
} from 'lucide-react'

type ActionItem = {
  task: string
  assignee: string | null
  due_date: string | null
}

type SpeakerHighlight = {
  speaker: string
  key_points: string[]
}

export default async function SharedAnalysisPage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params

  const { data: analysis } = await supabaseAdmin
    .from('analyses')
    .select('*')
    .eq('share_token', token)
    .eq('is_public', true)
    .single()

  if (!analysis) notFound()

  const actionItems = (analysis.action_items as unknown as ActionItem[]) ?? []
  const keyDecisions = (analysis.key_decisions as unknown as string[]) ?? []
  const importantTopics = (analysis.important_topics as unknown as string[]) ?? []
  const followUpTasks = (analysis.follow_up_tasks as unknown as string[]) ?? []
  const speakerHighlights = (analysis.speaker_highlights as unknown as SpeakerHighlight[]) ?? []

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-gray-900 font-bold">
            <Brain className="w-5 h-5 text-blue-600" />
            MeetingInsight
          </Link>
          <Link
            href="/sign-up"
            className="text-sm font-medium bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try it free
          </Link>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Title */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500 bg-gray-100 px-3 py-1 rounded-full mb-4">
            <Brain className="w-3 h-3" />
            AI Meeting Analysis
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{analysis.title}</h1>
          <p className="text-sm text-gray-500">
            {formatDate(analysis.created_at)} · {analysis.transcript_length} words
          </p>
        </div>

        <div className="space-y-6">
          {analysis.summary && (
            <Section icon={FileText} title="Meeting Summary" bgColor="bg-blue-50" iconColor="text-blue-600 bg-blue-100">
              <p className="text-gray-700 leading-relaxed">{analysis.summary}</p>
            </Section>
          )}

          {keyDecisions.length > 0 && (
            <Section icon={CheckCircle2} title="Key Decisions" bgColor="bg-green-50" iconColor="text-green-600 bg-green-100">
              <ul className="space-y-2">
                {keyDecisions.map((d, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 text-sm">{d}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {actionItems.length > 0 && (
            <Section icon={Target} title="Action Items" bgColor="bg-orange-50" iconColor="text-orange-600 bg-orange-100">
              <div className="space-y-3">
                {actionItems.map((item, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg">
                    <Target className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-800">{item.task}</p>
                      <div className="flex items-center gap-3 mt-1">
                        {item.assignee && (
                          <span className="flex items-center gap-1 text-xs text-gray-500">
                            <User className="w-3 h-3" />{item.assignee}
                          </span>
                        )}
                        {item.due_date && (
                          <span className="flex items-center gap-1 text-xs text-gray-500">
                            <Calendar className="w-3 h-3" />{item.due_date}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {importantTopics.length > 0 && (
            <Section icon={BarChart3} title="Important Topics" bgColor="bg-purple-50" iconColor="text-purple-600 bg-purple-100">
              <ul className="space-y-2">
                {importantTopics.map((t, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-2 flex-shrink-0" />
                    <span className="text-gray-700 text-sm">{t}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {followUpTasks.length > 0 && (
            <Section icon={ListChecks} title="Follow-Up Tasks" bgColor="bg-teal-50" iconColor="text-teal-600 bg-teal-100">
              <ul className="space-y-2">
                {followUpTasks.map((t, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <ListChecks className="w-4 h-4 text-teal-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 text-sm">{t}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {speakerHighlights.length > 0 && (
            <Section icon={Users} title="Speaker Highlights" bgColor="bg-indigo-50" iconColor="text-indigo-600 bg-indigo-100">
              <div className="space-y-4">
                {speakerHighlights.map((s, i) => (
                  <div key={i}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center">
                        <User className="w-3 h-3 text-indigo-600" />
                      </div>
                      <span className="font-medium text-gray-900 text-sm">{s.speaker}</span>
                    </div>
                    <ul className="ml-8 space-y-1">
                      {s.key_points.map((p, j) => (
                        <li key={j} className="flex items-start gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-indigo-300 mt-2 flex-shrink-0" />
                          <span className="text-gray-600 text-sm">{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Section>
          )}
        </div>

        {/* CTA Footer */}
        <div className="mt-10 p-6 bg-blue-600 rounded-2xl text-center">
          <Brain className="w-8 h-8 text-blue-200 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white mb-2">
            Get AI insights from your own meetings
          </h3>
          <p className="text-blue-100 text-sm mb-4">
            Free to try — 3 analyses per month, no credit card needed
          </p>
          <Link
            href="/sign-up"
            className="inline-flex items-center gap-2 bg-white text-blue-600 font-bold px-6 py-3 rounded-xl hover:bg-blue-50 transition-colors"
          >
            Try MeetingInsight free
          </Link>
        </div>
      </main>
    </div>
  )
}

function Section({
  icon: Icon,
  title,
  iconColor,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  bgColor: string
  iconColor: string
  children: React.ReactNode
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-3">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconColor}`}>
          <Icon className="w-4 h-4" />
        </div>
        <h2 className="font-semibold text-gray-900">{title}</h2>
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  )
}
