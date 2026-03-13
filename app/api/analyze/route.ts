import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/supabase'
import { analyzeTranscript } from '@/lib/openai'
import { getOrCreateUser, canUserAnalyze } from '@/lib/user'
import { generateShareToken, wordCount } from '@/lib/utils'

export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Ensure user exists in DB
    await getOrCreateUser()

    // Check usage limits
    const usage = await canUserAnalyze(userId)
    if (!usage.allowed) {
      return NextResponse.json(
        { error: usage.reason, upgrade_required: true },
        { status: 403 }
      )
    }

    const body = await req.json()
    const { transcript, title } = body

    if (!transcript || typeof transcript !== 'string') {
      return NextResponse.json({ error: 'Transcript is required' }, { status: 400 })
    }

    if (transcript.trim().length < 50) {
      return NextResponse.json(
        { error: 'Transcript is too short. Please provide a meaningful meeting transcript.' },
        { status: 400 }
      )
    }

    // Get user from DB for their ID
    const { data: user } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('clerk_id', userId)
      .single()

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Create analysis record with 'processing' status
    const shareToken = generateShareToken()
    const { data: analysis, error: insertError } = await supabaseAdmin
      .from('analyses')
      .insert({
        user_id: user.id,
        title: title || `Meeting Analysis - ${new Date().toLocaleDateString()}`,
        transcript_text: transcript,
        transcript_length: wordCount(transcript),
        status: 'processing',
        share_token: shareToken,
      })
      .select('id')
      .single()

    if (insertError || !analysis) {
      return NextResponse.json({ error: 'Failed to create analysis' }, { status: 500 })
    }

    // Run AI analysis
    const startTime = Date.now()
    let result, tokens_used

    try {
      const analysisResult = await analyzeTranscript(transcript)
      result = analysisResult.result
      tokens_used = analysisResult.tokens_used
    } catch (aiError) {
      // Mark as failed
      await supabaseAdmin
        .from('analyses')
        .update({
          status: 'failed',
          error_message: aiError instanceof Error ? aiError.message : 'AI analysis failed',
        })
        .eq('id', analysis.id)

      return NextResponse.json({ error: 'AI analysis failed. Please try again.' }, { status: 500 })
    }

    const processingTime = Date.now() - startTime

    // Update analysis with results
    const { data: updatedAnalysis } = await supabaseAdmin
      .from('analyses')
      .update({
        status: 'completed',
        summary: result.summary,
        key_decisions: result.key_decisions,
        action_items: result.action_items,
        important_topics: result.important_topics,
        follow_up_tasks: result.follow_up_tasks,
        speaker_highlights: result.speaker_highlights,
        processing_time_ms: processingTime,
        tokens_used,
      })
      .eq('id', analysis.id)
      .select('*')
      .single()

    // Increment usage count
    await supabaseAdmin
      .from('users')
      .update({
        analyses_count_this_month: (usage.analyses_used ?? 0) + 1,
      })
      .eq('clerk_id', userId)

    return NextResponse.json({
      success: true,
      analysis_id: analysis.id,
      analysis: updatedAnalysis,
    })
  } catch (error) {
    console.error('Analysis error:', error)
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    )
  }
}
