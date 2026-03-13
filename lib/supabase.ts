import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Client-side Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Server-side Supabase client (bypasses RLS)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

export type Database = {
  users: {
    id: string
    clerk_id: string
    email: string
    name: string | null
    stripe_customer_id: string | null
    stripe_subscription_id: string | null
    subscription_status: 'free' | 'pro' | 'canceled'
    subscription_current_period_end: string | null
    analyses_count_this_month: number
    analyses_reset_date: string
    created_at: string
    updated_at: string
  }
  analyses: {
    id: string
    user_id: string
    title: string
    transcript_text: string
    transcript_length: number
    summary: string | null
    key_decisions: string[]
    action_items: ActionItem[]
    important_topics: string[]
    follow_up_tasks: string[]
    speaker_highlights: SpeakerHighlight[]
    status: 'processing' | 'completed' | 'failed'
    error_message: string | null
    processing_time_ms: number | null
    model_used: string
    tokens_used: number | null
    is_public: boolean
    share_token: string | null
    created_at: string
    updated_at: string
  }
}

export type ActionItem = {
  task: string
  assignee: string | null
  due_date: string | null
}

export type SpeakerHighlight = {
  speaker: string
  key_points: string[]
}

export type Analysis = Database['analyses']
export type User = Database['users']
