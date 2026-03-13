'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@clerk/nextjs'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/Button'
import { Check, Zap, Brain } from 'lucide-react'
import { PLANS } from '@/lib/stripe'
import { cn } from '@/lib/utils'

export default function PricingPage() {
  const { isSignedIn } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleUpgrade() {
    if (!isSignedIn) {
      router.push('/sign-up')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/stripe/checkout', { method: 'POST' })
      const data = await res.json()
      if (data.url) window.location.href = data.url
      if (data.error) {
        // Already pro
        router.push('/dashboard')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">
        {/* Header */}
        <section className="bg-white border-b border-gray-100 py-16 text-center">
          <div className="max-w-2xl mx-auto px-4">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Simple, honest pricing</h1>
            <p className="text-lg text-gray-600">
              Start free and upgrade when you need more. No hidden fees.
            </p>
          </div>
        </section>

        {/* Plans */}
        <section className="py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
              {/* Free Plan */}
              <div className="bg-white border border-gray-200 rounded-2xl p-8">
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-1">{PLANS.free.name}</h2>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-gray-900">$0</span>
                    <span className="text-gray-500">/month</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">Perfect to get started</p>
                </div>

                <ul className="space-y-3 mb-8">
                  {PLANS.free.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-gray-600">{f}</span>
                    </li>
                  ))}
                </ul>

                {isSignedIn ? (
                  <Link
                    href="/dashboard"
                    className="block w-full text-center py-3 px-6 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                  >
                    Go to Dashboard
                  </Link>
                ) : (
                  <Link
                    href="/sign-up"
                    className="block w-full text-center py-3 px-6 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                  >
                    Get started free
                  </Link>
                )}
              </div>

              {/* Pro Plan */}
              <div className="bg-blue-600 border border-blue-600 rounded-2xl p-8 relative overflow-hidden">
                <div className="absolute top-4 right-4">
                  <span className="bg-blue-500 text-white text-xs font-medium px-2.5 py-1 rounded-full">
                    Most Popular
                  </span>
                </div>

                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-1">
                    <Zap className="w-5 h-5 text-blue-200" />
                    <h2 className="text-xl font-bold text-white">{PLANS.pro.name}</h2>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold text-white">${PLANS.pro.price}</span>
                    <span className="text-blue-200">/month</span>
                  </div>
                  <p className="text-sm text-blue-200 mt-2">For teams and power users</p>
                </div>

                <ul className="space-y-3 mb-8">
                  {PLANS.pro.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-blue-300 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-blue-100">{f}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={handleUpgrade}
                  loading={loading}
                  className="w-full bg-white text-blue-600 hover:bg-blue-50 focus:ring-white py-3"
                >
                  <Zap className="w-4 h-4" />
                  {isSignedIn ? 'Upgrade to Pro' : 'Get Pro'}
                </Button>
              </div>
            </div>

            {/* FAQ */}
            <div className="mt-16 max-w-2xl mx-auto">
              <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">
                Frequently asked questions
              </h2>
              <div className="space-y-6">
                {[
                  {
                    q: 'What counts as an analysis?',
                    a: 'Each time you submit a transcript and receive insights, that counts as one analysis.',
                  },
                  {
                    q: 'Can I use any transcript format?',
                    a: 'Yes — paste text from Zoom, Teams, Google Meet, Otter.ai, or any text-based transcript. We also accept .txt, .vtt, and .srt files.',
                  },
                  {
                    q: 'What happens when my free limit resets?',
                    a: 'Your 3 free analyses reset at the start of each calendar month.',
                  },
                  {
                    q: 'Can I cancel my Pro subscription?',
                    a: 'Yes, cancel anytime from your billing portal. You keep Pro access until the end of your billing period.',
                  },
                  {
                    q: 'Is my transcript data private?',
                    a: 'Your transcripts are processed securely and stored only in your account. We never share or use your data for training.',
                  },
                ].map((item) => (
                  <div key={item.q} className="border-b border-gray-200 pb-6">
                    <h3 className="font-semibold text-gray-900 mb-2">{item.q}</h3>
                    <p className="text-gray-600 text-sm">{item.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-gray-50 border-t border-gray-200">
          <div className="max-w-xl mx-auto px-4 text-center">
            <Brain className="w-10 h-10 text-blue-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              Ready to get insights from your meetings?
            </h2>
            <p className="text-gray-600 mb-6">Start free — no credit card required.</p>
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 bg-blue-600 text-white font-semibold px-8 py-3 rounded-xl hover:bg-blue-700 transition-colors"
            >
              Get started free
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
