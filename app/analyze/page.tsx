'use client'

import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/Button'
import { wordCount } from '@/lib/utils'
import { Upload, FileText, X, Brain, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function AnalyzePage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [transcript, setTranscript] = useState('')
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [upgradeRequired, setUpgradeRequired] = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)

  const words = wordCount(transcript)
  const chars = transcript.length

  async function handleAnalyze() {
    if (!transcript.trim()) {
      setError('Please paste or upload a meeting transcript.')
      return
    }
    if (transcript.trim().length < 50) {
      setError('Transcript is too short. Please provide a meaningful meeting transcript.')
      return
    }

    setLoading(true)
    setError('')
    setUpgradeRequired(false)

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: transcript.trim(),
          title: title.trim() || undefined,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        if (data.upgrade_required) {
          setUpgradeRequired(true)
          setError(data.error)
        } else {
          setError(data.error || 'Analysis failed. Please try again.')
        }
        return
      }

      router.push(`/analyses/${data.analysis_id}`)
    } catch {
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleUpgrade() {
    const res = await fetch('/api/stripe/checkout', { method: 'POST' })
    const data = await res.json()
    if (data.url) window.location.href = data.url
  }

  function handleFileUpload(file: File) {
    if (!file.type.startsWith('text/') && !file.name.endsWith('.txt') && !file.name.endsWith('.vtt') && !file.name.endsWith('.srt')) {
      setError('Please upload a text file (.txt, .vtt, .srt)')
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      setTranscript(content)
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ''))
      }
    }
    reader.readAsText(file)
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFileUpload(file)
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false)
  }, [])

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Analyze Meeting</h1>
          <p className="text-gray-500">
            Paste your transcript below or upload a text file. We&apos;ll extract all insights instantly.
          </p>
        </div>

        <div className="space-y-4">
          {/* Title input */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1.5">
              Meeting title <span className="text-gray-400">(optional)</span>
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Q4 Planning Call, Product Review, Client Onboarding"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Transcript input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="transcript" className="block text-sm font-medium text-gray-700">
                Meeting transcript
              </label>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload file
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.vtt,.srt,text/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleFileUpload(file)
              }}
            />

            <div
              className={cn(
                'relative rounded-xl border-2 transition-colors',
                isDragOver
                  ? 'border-blue-400 bg-blue-50'
                  : transcript
                  ? 'border-gray-200 bg-white'
                  : 'border-dashed border-gray-300 bg-white'
              )}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              {!transcript && (
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-8">
                  <FileText className="w-8 h-8 text-gray-300 mb-2" />
                  <p className="text-sm text-gray-400 text-center">
                    Paste your transcript here or drag & drop a file
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Supports Zoom, Teams, Google Meet, and any text format
                  </p>
                </div>
              )}
              <textarea
                id="transcript"
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder=""
                className="w-full h-72 px-4 py-4 text-sm text-gray-700 bg-transparent resize-none focus:outline-none focus:ring-0 rounded-xl"
                style={{ minHeight: 288 }}
              />
              {transcript && (
                <button
                  onClick={() => setTranscript('')}
                  className="absolute top-3 right-3 p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {transcript && (
              <p className="text-xs text-gray-400 mt-1.5">
                {words.toLocaleString()} words · {chars.toLocaleString()} characters
                {chars > 80000 && (
                  <span className="text-amber-600 ml-2">
                    Long transcript — will be processed in chunks
                  </span>
                )}
              </p>
            )}
          </div>

          {/* Error message */}
          {error && (
            <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-red-700">{error}</p>
                {upgradeRequired && (
                  <button
                    onClick={handleUpgrade}
                    className="mt-2 text-sm font-medium text-red-700 underline hover:no-underline"
                  >
                    Upgrade to Pro — $12/month for unlimited analyses →
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="flex flex-col items-center gap-4 py-8 bg-blue-50 border border-blue-100 rounded-xl">
              <div className="flex items-center gap-3">
                <Brain className="w-6 h-6 text-blue-600 animate-pulse" />
                <span className="text-sm font-medium text-blue-700">
                  AI is analyzing your transcript...
                </span>
              </div>
              <div className="w-48 bg-blue-200 rounded-full h-1.5">
                <div className="bg-blue-600 h-1.5 rounded-full animate-pulse w-3/4" />
              </div>
              <p className="text-xs text-blue-500">
                This usually takes 10–30 seconds depending on transcript length
              </p>
            </div>
          )}

          {/* Submit button */}
          {!loading && (
            <Button
              onClick={handleAnalyze}
              size="lg"
              className="w-full"
              disabled={!transcript.trim()}
            >
              <Brain className="w-5 h-5" />
              Analyze Meeting
            </Button>
          )}

          <p className="text-xs text-gray-400 text-center">
            Your transcript is processed securely and never stored beyond your account.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  )
}
