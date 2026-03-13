import { auth } from '@clerk/nextjs/server'
import { supabaseAdmin } from './supabase'

export async function getOrCreateUser() {
  const { userId, sessionClaims } = await auth()
  if (!userId) return null

  // Try to find existing user
  const { data: existingUser } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('clerk_id', userId)
    .single()

  if (existingUser) {
    // Reset monthly count if needed
    const resetDate = new Date(existingUser.analyses_reset_date)
    const now = new Date()
    if (
      resetDate.getMonth() !== now.getMonth() ||
      resetDate.getFullYear() !== now.getFullYear()
    ) {
      const { data: updated } = await supabaseAdmin
        .from('users')
        .update({
          analyses_count_this_month: 0,
          analyses_reset_date: now.toISOString().split('T')[0],
        })
        .eq('clerk_id', userId)
        .select('*')
        .single()
      return updated
    }
    return existingUser
  }

  // Create new user
  const email = sessionClaims?.email as string ?? ''
  const name = sessionClaims?.fullName as string ?? ''

  const { data: newUser } = await supabaseAdmin
    .from('users')
    .insert({
      clerk_id: userId,
      email,
      name,
    })
    .select('*')
    .single()

  return newUser
}

export async function canUserAnalyze(userId: string): Promise<{
  allowed: boolean
  reason?: string
  analyses_used: number
  analyses_limit: number
}> {
  const { data: user } = await supabaseAdmin
    .from('users')
    .select('subscription_status, analyses_count_this_month')
    .eq('clerk_id', userId)
    .single()

  if (!user) return { allowed: false, reason: 'User not found', analyses_used: 0, analyses_limit: 0 }

  if (user.subscription_status === 'pro') {
    return { allowed: true, analyses_used: user.analyses_count_this_month, analyses_limit: -1 }
  }

  const FREE_LIMIT = 3
  if (user.analyses_count_this_month >= FREE_LIMIT) {
    return {
      allowed: false,
      reason: `Free plan limit reached (${FREE_LIMIT}/month). Upgrade to Pro for unlimited analyses.`,
      analyses_used: user.analyses_count_this_month,
      analyses_limit: FREE_LIMIT,
    }
  }

  return {
    allowed: true,
    analyses_used: user.analyses_count_this_month,
    analyses_limit: FREE_LIMIT,
  }
}

export async function incrementAnalysisCount(clerkId: string) {
  await supabaseAdmin.rpc('increment_analysis_count', { p_clerk_id: clerkId })
}
