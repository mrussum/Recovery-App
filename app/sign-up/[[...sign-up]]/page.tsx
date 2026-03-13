import { SignUp } from '@clerk/nextjs'
import { Brain } from 'lucide-react'
import Link from 'next/link'

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center py-12 px-4">
      <Link href="/" className="flex items-center gap-2 text-gray-900 font-bold text-xl mb-8">
        <Brain className="w-7 h-7 text-blue-600" />
        MeetingInsight
      </Link>
      <SignUp />
    </div>
  )
}
