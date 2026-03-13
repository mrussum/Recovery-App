'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { formatRelativeTime, truncate } from '@/lib/utils'
import {
  Plus,
  FileText,
  Trash2,
  Crown,
  BarChart3,
  Calendar,
  ChevronRight,
  AlertCircle,
} from 'lucide-react'

type AnalysisSummary = {
  id: string
  title: string
  summary: string | null
  status: string
  created_at: string
  transcript_length: number
  is_public: boolean
}

type UserData = {
  subscription_status: string
  analyses_count_this_month: number
  total_analyses: number
}

export default function DashboardPage() {
  const router = useRouter()
  const [analyses, setAnalyses] = useState<AnalysisSummary[]>([])
  const [user, setUser] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [upgradeLoading, setUpgradeLoading] = useState(false)

  useEffect(() => {
    async function fetchData() {
      try {
        const [analysesRes, userRes] = await Promise.all([
          fetch('/api/analyses'),
          fetch('/api/user'),
        ])
        const analysesData = await analysesRes.json()
        const userData = await userRes.json()
        setAnalyses(analysesData.analyses ?? [])
        setUser(userData.user ?? null)
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  async function handleDelete(id: string) {
    if (!confirm('Delete this analysis? This cannot be undone.')) return
    setDeletingId(id)
    try {
      await fetch(`/api/analyses/${id}`, { method: 'DELETE' })
      setAnalyses((prev) => prev.filter((a) => a.id !== id))
    } finally {
      setDeletingId(null)
    }
  }

  async function handleUpgrade() {
    setUpgradeLoading(true)
    try {
      const res = await fetch('/api/stripe/checkout', { method: 'POST' })
      const data = await res.json()
      if (data.url) window.location.href = data.url
    } finally {
      setUpgradeLoading(false)
    }
  }

  async function handleBillingPortal() {
    const res = await fetch('/api/stripe/portal', { method: 'POST' })
    const data = await res.json()
    if (data.url) window.location.href = data.url
  }

  const isPro = user?.subscription_status === 'pro'
  const usagePercent = isPro ? 100 : Math.min(((user?.analyses_count_this_month ?? 0) / 3) * 100, 100)
  const isAtLimit = !isPro && (user?.analyses_count_this_month ?? 0) >= 3

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">Your meeting analyses</p>
          </div>
          <Button
            onClick={() => router.push('/analyze')}
            disabled={isAtLimit}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Analysis
          </Button>
        </div>

        {/* Stats Row */}
        {user && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex items-center gap-3 mb-2">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-gray-600">Total Analyses</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">{user.total_analyses}</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex items-center gap-3 mb-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-gray-600">This Month</span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {user.analyses_count_this_month}
                {!isPro && <span className="text-sm font-normal text-gray-400"> / 3</span>}
              </p>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex items-center gap-3 mb-3">
                <Crown className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-gray-600">Plan</span>
              </div>
              <div className="flex items-center justify-between">
                <Badge variant={isPro ? 'success' : 'default'}>
                  {isPro ? 'Pro' : 'Free'}
                </Badge>
                {isPro ? (
                  <button
                    onClick={handleBillingPortal}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Manage
                  </button>
                ) : (
                  <button
                    onClick={handleUpgrade}
                    className="text-xs text-blue-600 hover:underline font-medium"
                  >
                    Upgrade →
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Upgrade prompt if at limit */}
        {isAtLimit && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-amber-900">
                You&apos;ve used all 3 free analyses this month
              </p>
              <p className="text-sm text-amber-700 mt-1">
                Upgrade to Pro for $12/month to get unlimited analyses.
              </p>
            </div>
            <Button
              size="sm"
              loading={upgradeLoading}
              onClick={handleUpgrade}
            >
              Upgrade to Pro
            </Button>
          </div>
        )}

        {/* Analyses List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-xl p-5 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-2" />
                <div className="h-3 bg-gray-100 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : analyses.length === 0 ? (
          <div className="text-center py-16 bg-white border border-gray-200 rounded-xl">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No analyses yet</h3>
            <p className="text-gray-500 mb-6">
              Paste your first meeting transcript to get started.
            </p>
            <Button onClick={() => router.push('/analyze')}>
              <Plus className="w-4 h-4" />
              Analyze Your First Meeting
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {analyses.map((analysis) => (
              <div
                key={analysis.id}
                className="bg-white border border-gray-200 rounded-xl p-5 flex items-start gap-4 hover:shadow-sm transition-shadow"
              >
                <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900 truncate">{analysis.title}</h3>
                    {analysis.status === 'processing' && (
                      <Badge variant="warning">Processing</Badge>
                    )}
                    {analysis.status === 'failed' && (
                      <Badge variant="error">Failed</Badge>
                    )}
                  </div>
                  {analysis.summary && (
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {truncate(analysis.summary, 150)}
                    </p>
                  )}
                  <p className="text-xs text-gray-400 mt-2">
                    {formatRelativeTime(analysis.created_at)} · {analysis.transcript_length} words
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => handleDelete(analysis.id)}
                    disabled={deletingId === analysis.id}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <Link
                    href={`/analyses/${analysis.id}`}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
