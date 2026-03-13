import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import {
  Brain,
  Zap,
  CheckCircle2,
  ArrowRight,
  FileText,
  ListChecks,
  Users,
  Target,
  BarChart3,
  Shield,
} from 'lucide-react'

const features = [
  {
    icon: FileText,
    title: 'Meeting Summary',
    description: 'Get a concise 2–4 sentence summary of your entire meeting instantly.',
  },
  {
    icon: Target,
    title: 'Action Items',
    description: 'Every task extracted with the person responsible and due date.',
  },
  {
    icon: CheckCircle2,
    title: 'Key Decisions',
    description: 'All decisions made during the meeting, clearly listed.',
  },
  {
    icon: ListChecks,
    title: 'Follow-Up Tasks',
    description: 'Next steps and follow-ups so nothing falls through the cracks.',
  },
  {
    icon: BarChart3,
    title: 'Discussion Topics',
    description: 'Important topics discussed, extracted and organized.',
  },
  {
    icon: Users,
    title: 'Speaker Highlights',
    description: 'Key points per speaker when speakers are identified in the transcript.',
  },
]

const testimonials = [
  {
    quote: 'I save 30 minutes after every team call. The action items are spot-on.',
    author: 'Sarah K.',
    role: 'Startup Founder',
  },
  {
    quote: 'Game changer for our sales team. We never miss a follow-up now.',
    author: 'Marcus T.',
    role: 'VP of Sales',
  },
  {
    quote: 'Our consultants paste the transcript and have a client summary in 10 seconds.',
    author: 'Elena R.',
    role: 'Management Consultant',
  },
]

const steps = [
  { step: '1', title: 'Paste your transcript', desc: 'From Zoom, Teams, Google Meet — any format works.' },
  { step: '2', title: 'Click Analyze', desc: 'Our AI processes the entire transcript in seconds.' },
  { step: '3', title: 'Get clear insights', desc: 'Summary, decisions, action items — ready to share.' },
]

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-20 sm:py-28 text-center">
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-sm font-medium px-4 py-2 rounded-full mb-6">
            <Zap className="w-4 h-4" />
            Powered by GPT-4o
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
            Turn long meeting transcripts
            <br />
            <span className="text-blue-600">into clear insights in seconds</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
            Paste any meeting transcript and instantly get a structured summary, action items,
            key decisions, and follow-up tasks — ready to share.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 bg-blue-600 text-white font-semibold px-8 py-4 rounded-xl hover:bg-blue-700 transition-colors text-lg"
            >
              Analyze Your Meeting
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 bg-white text-gray-700 font-semibold px-8 py-4 rounded-xl border border-gray-300 hover:bg-gray-50 transition-colors text-lg"
            >
              View Pricing
            </Link>
          </div>
          <p className="text-sm text-gray-500 mt-4">
            Free plan includes 3 analyses/month — no credit card required
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How it works</h2>
            <p className="text-lg text-gray-600">Three steps to meeting clarity</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-12 h-12 bg-blue-600 text-white rounded-xl flex items-center justify-center text-xl font-bold mx-auto mb-4">
                  {s.step}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{s.title}</h3>
                <p className="text-gray-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Everything extracted automatically
            </h2>
            <p className="text-lg text-gray-600">
              No more manually reviewing hours of meeting transcripts
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => {
              const Icon = f.icon
              return (
                <div key={f.title} className="p-6 rounded-xl border border-gray-200 bg-white">
                  <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
                  <p className="text-sm text-gray-600">{f.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Loved by busy professionals</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.author} className="bg-white rounded-xl border border-gray-200 p-6">
                <p className="text-gray-700 mb-4 italic">&ldquo;{t.quote}&rdquo;</p>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{t.author}</p>
                  <p className="text-gray-500 text-sm">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing teaser */}
      <section className="py-20 bg-white">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <Shield className="w-12 h-12 text-blue-600 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Simple, honest pricing</h2>
          <p className="text-lg text-gray-600 mb-8">
            Start free with 3 analyses per month. Upgrade to Pro for{' '}
            <strong>$12/month</strong> for unlimited analyses.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 bg-blue-600 text-white font-semibold px-8 py-4 rounded-xl hover:bg-blue-700 transition-colors"
            >
              Start for free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 bg-white text-gray-700 font-semibold px-8 py-4 rounded-xl border border-gray-300 hover:bg-gray-50 transition-colors"
            >
              Compare plans
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <Brain className="w-12 h-12 text-blue-200 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-white mb-4">
            Stop rereading transcripts.
            <br />
            Start acting on insights.
          </h2>
          <p className="text-blue-100 text-lg mb-8">
            Join professionals who save hours every week with AI-powered meeting analysis.
          </p>
          <Link
            href="/sign-up"
            className="inline-flex items-center gap-2 bg-white text-blue-600 font-bold px-8 py-4 rounded-xl hover:bg-blue-50 transition-colors text-lg"
          >
            Analyze Your Meeting Now
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  )
}
