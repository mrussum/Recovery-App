import type { Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import './globals.css'

export const metadata: Metadata = {
  title: 'MeetingInsight — AI Meeting Transcript Analyzer',
  description:
    'Turn long meeting transcripts into clear insights in seconds. Get summaries, action items, decisions, and more powered by AI.',
  keywords: 'meeting transcript, AI analysis, meeting summary, action items, productivity',
  openGraph: {
    title: 'MeetingInsight — AI Meeting Transcript Analyzer',
    description: 'Turn long meeting transcripts into clear insights in seconds.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className="bg-gray-50 min-h-screen antialiased">{children}</body>
      </html>
    </ClerkProvider>
  )
}
