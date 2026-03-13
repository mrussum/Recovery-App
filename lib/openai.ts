import OpenAI from 'openai'

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
})

const ANALYSIS_PROMPT = `You are an expert meeting analyst. Analyze the following meeting transcript and extract structured insights.

Return a JSON object with EXACTLY this structure (no markdown, just raw JSON):
{
  "summary": "A concise 2-4 sentence summary of the meeting",
  "key_decisions": [
    "Decision 1 made during the meeting",
    "Decision 2 made during the meeting"
  ],
  "action_items": [
    {
      "task": "Clear description of the task",
      "assignee": "Person responsible or null if unassigned",
      "due_date": "Due date if mentioned or null"
    }
  ],
  "important_topics": [
    "Key topic or discussion point 1",
    "Key topic or discussion point 2"
  ],
  "follow_up_tasks": [
    "Follow-up task or next step 1",
    "Follow-up task or next step 2"
  ],
  "speaker_highlights": [
    {
      "speaker": "Speaker name",
      "key_points": ["Key point they made", "Another key point"]
    }
  ]
}

Rules:
- Be concise and actionable
- Extract only what was explicitly discussed
- For action_items, always include who is responsible if mentioned
- For speaker_highlights, only include if speakers are clearly identified
- If no speakers are identified, return empty array for speaker_highlights
- Return valid JSON only, no extra text`

// Max tokens per chunk (GPT-4o has 128k context, but we keep chunks manageable)
const MAX_CHUNK_CHARS = 80000

export function chunkTranscript(transcript: string): string[] {
  if (transcript.length <= MAX_CHUNK_CHARS) return [transcript]

  const chunks: string[] = []
  let start = 0

  while (start < transcript.length) {
    let end = start + MAX_CHUNK_CHARS

    // Try to break at a natural boundary (newline)
    if (end < transcript.length) {
      const lastNewline = transcript.lastIndexOf('\n', end)
      if (lastNewline > start) end = lastNewline
    }

    chunks.push(transcript.slice(start, end))
    start = end
  }

  return chunks
}

export type AnalysisResult = {
  summary: string
  key_decisions: string[]
  action_items: Array<{
    task: string
    assignee: string | null
    due_date: string | null
  }>
  important_topics: string[]
  follow_up_tasks: string[]
  speaker_highlights: Array<{
    speaker: string
    key_points: string[]
  }>
}

export async function analyzeTranscript(transcript: string): Promise<{
  result: AnalysisResult
  tokens_used: number
}> {
  const chunks = chunkTranscript(transcript)
  let totalTokens = 0

  if (chunks.length === 1) {
    // Single chunk - direct analysis
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: ANALYSIS_PROMPT },
        { role: 'user', content: `Transcript:\n\n${chunks[0]}` },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    })

    totalTokens = response.usage?.total_tokens ?? 0
    const result = JSON.parse(response.choices[0].message.content!) as AnalysisResult
    return { result, tokens_used: totalTokens }
  }

  // Multi-chunk: analyze each chunk, then synthesize
  const chunkResults: AnalysisResult[] = []

  for (const chunk of chunks) {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: ANALYSIS_PROMPT },
        {
          role: 'user',
          content: `This is part ${chunks.indexOf(chunk) + 1} of ${chunks.length} of a meeting transcript. Extract what you can from this portion:\n\n${chunk}`,
        },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    })

    totalTokens += response.usage?.total_tokens ?? 0
    chunkResults.push(JSON.parse(response.choices[0].message.content!) as AnalysisResult)
  }

  // Synthesize all chunk results
  const synthesisPrompt = `You are merging multiple partial analyses of the same meeting into one unified analysis.

Merge these partial analyses into a single coherent JSON response following this structure:
- Combine and deduplicate all items
- Create a unified summary covering the full meeting
- Remove duplicate action items (same task/person)
- Remove duplicate decisions
- Maintain all unique speaker highlights

Return valid JSON only matching the exact structure of the input analyses.`

  const synthesisResponse = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: synthesisPrompt },
      {
        role: 'user',
        content: `Partial analyses to merge:\n\n${JSON.stringify(chunkResults, null, 2)}`,
      },
    ],
    temperature: 0.2,
    response_format: { type: 'json_object' },
  })

  totalTokens += synthesisResponse.usage?.total_tokens ?? 0
  const result = JSON.parse(synthesisResponse.choices[0].message.content!) as AnalysisResult
  return { result, tokens_used: totalTokens }
}
