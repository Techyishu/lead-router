import OpenAI from 'openai'
import { createHash } from 'crypto'

// Initialize OpenAI client
const getOpenAIClient = () => {
  const apiKey = process.env.OPENAI_API_KEY

  if (!apiKey) {
    throw new Error('OPENAI_API_KEY environment variable is not set')
  }

  return new OpenAI({
    apiKey,
  })
}

export type AIFormData = {
  name: string
  phone: string
  email?: string
  serviceInterested?: string
  budgetRange?: string
  timeline?: string
  decisionMaker?: string
  freeText?: string
  preferredPaymentMethod?: string
  // Industry-specific fields
  industry?: string
  formVariant?: string
  [key: string]: any // Allow dynamic fields for industry-specific forms
}

export type AIScoreResult = {
  score: number
  tags: string[]
  suggestions: string[]
}

// Simple in-memory cache for common scores (to reduce API costs)
const scoreCache = new Map<string, AIScoreResult>()
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes
const cacheTimestamps = new Map<string, number>()
const MAX_CACHE_SIZE = 1000 // Maximum number of entries before eviction
const CLEANUP_INTERVAL = 10 * 60 * 1000 // Clean up every 10 minutes

// Track access order for LRU eviction
const cacheAccessOrder = new Map<string, number>()
let accessCounter = 0

// Initialize periodic cleanup
let cleanupInterval: NodeJS.Timeout | null = null

/**
 * Removes expired entries from the cache
 */
const cleanupExpiredEntries = (): void => {
  const now = Date.now()
  const keysToDelete: string[] = []

  // Find expired entries
  for (const [key, timestamp] of cacheTimestamps.entries()) {
    if (now - timestamp >= CACHE_TTL) {
      keysToDelete.push(key)
    }
  }

  // Remove expired entries
  for (const key of keysToDelete) {
    scoreCache.delete(key)
    cacheTimestamps.delete(key)
    cacheAccessOrder.delete(key)
  }

  if (keysToDelete.length > 0) {
    console.log(`[OpenAI Cache] Cleaned up ${keysToDelete.length} expired entries`)
  }
}

/**
 * Evicts least recently used entries if cache exceeds maximum size
 */
const evictIfNeeded = (): void => {
  if (scoreCache.size <= MAX_CACHE_SIZE) {
    return
  }

  // Sort by access order (oldest first)
  const entries = Array.from(cacheAccessOrder.entries())
    .sort((a, b) => a[1] - b[1])

  // Calculate how many to evict (keep 80% of max size)
  const targetSize = Math.floor(MAX_CACHE_SIZE * 0.8)
  const toEvict = scoreCache.size - targetSize

  // Evict oldest entries
  for (let i = 0; i < toEvict && i < entries.length; i++) {
    const [key] = entries[i]
    scoreCache.delete(key)
    cacheTimestamps.delete(key)
    cacheAccessOrder.delete(key)
  }

  console.log(`[OpenAI Cache] Evicted ${toEvict} entries to maintain size limit`)
}

/**
 * Starts periodic cache cleanup
 */
const startCleanupInterval = (): void => {
  if (cleanupInterval) {
    return // Already started
  }

  cleanupInterval = setInterval(() => {
    cleanupExpiredEntries()
    evictIfNeeded()
  }, CLEANUP_INTERVAL)

  // Clean up on process exit
  if (typeof process !== 'undefined') {
    process.on('SIGINT', () => {
      if (cleanupInterval) {
        clearInterval(cleanupInterval)
      }
    })
    process.on('SIGTERM', () => {
      if (cleanupInterval) {
        clearInterval(cleanupInterval)
      }
    })
  }
}

/**
 * Creates a hash-based cache key from form data to prevent collisions
 */
const createCacheKey = (formData: AIFormData): string => {
  // Create normalized object with all form fields sorted for consistent hashing
  const normalized: Record<string, unknown> = {}
  
  // Add industry and formVariant first (with defaults)
  normalized.industry = formData.industry || 'generic'
  normalized.formVariant = formData.formVariant || 'default'
  
  // Add all other form fields, sorted by key for consistency
  const otherFields = Object.entries(formData)
    .filter(([key]) => key !== 'industry' && key !== 'formVariant')
    .sort(([a], [b]) => a.localeCompare(b))
  
  for (const [key, value] of otherFields) {
    normalized[key] = value
  }

  // Create a stable JSON string representation
  const dataStr = JSON.stringify(normalized)

  // Generate SHA-256 hash for reliable, collision-resistant cache key
  const hash = createHash('sha256').update(dataStr).digest('hex')

  // Use first 16 characters of hash (64 bits of entropy, sufficient for cache keys)
  return `${normalized.industry}-${normalized.formVariant}-${hash.substring(0, 16)}`
}

/**
 * Scores a lead using OpenAI based on SMB sales signals
 * Supports both generic and industry-specific forms
 */
export const scoreLead = async (formData: AIFormData): Promise<AIScoreResult> => {
  // Start cleanup interval on first use
  startCleanupInterval()

  // Create reliable cache key using hash function to prevent collisions
  const cacheKey = createCacheKey(formData)
  
  // Check cache
  const cached = scoreCache.get(cacheKey)
  const cacheTime = cacheTimestamps.get(cacheKey)
  const now = Date.now()
  
  // Return cached value if valid
  if (cached && cacheTime && now - cacheTime < CACHE_TTL) {
    // Update access order for LRU tracking
    accessCounter++
    cacheAccessOrder.set(cacheKey, accessCounter)
    return cached
  }

  // Remove expired entry if it exists
  if (cached && cacheTime && now - cacheTime >= CACHE_TTL) {
    scoreCache.delete(cacheKey)
    cacheTimestamps.delete(cacheKey)
    cacheAccessOrder.delete(cacheKey)
  }

  const client = getOpenAIClient()

  // Build industry-specific prompt
  const industryContext = formData.industry 
    ? `Industry: ${formData.industry}\nForm Variant: ${formData.formVariant}\n`
    : ''
  
  // Extract key fields dynamically
  const budgetField = formData.budgetRange || formData.loanAmount || 'Not specified'
  const timelineField = formData.timeline || formData.urgency || formData.consultationDate || formData.preferredDate || 'Not specified'
  const decisionField = formData.decisionMaker || 'Not specified'
  const serviceField = formData.serviceInterested || formData.projectType || formData.serviceType || formData.caseType || formData.goal || formData.productInterest || 'Not specified'
  const textField = formData.freeText || formData.additionalInfo || ''

  const prompt = `Score this lead 0-100 based on high-value SMB sales signals for ${formData.industry || 'general business'}:

${industryContext}
Budget/Amount: ${budgetField} (+30 points for high budget/amount)
Timeline/Urgency: ${timelineField} (+25 points for urgent/immediate timelines)
Decision maker: ${decisionField} (+20 points for "Yes" or decision-ready indicators)
Service/Interest: ${serviceField} (+10 points for specific services)    
Additional context: "${textField}" (+5 points for additional context) 

Calculate the score (0-100) and return ONLY a valid JSON object with this exact structure:
{
  "score": <number 0-100>,
  "tags": ["hot" or "warm" or "cold", "budget-aware" if budget is high, "urgent" if timeline is immediate/urgent, "decision-ready" if decision maker is Yes, and industry-specific tags],
  "suggestions": [
    "First personalized WhatsApp message option 1 (max 200 chars, industry-appropriate)",
    "First personalized WhatsApp message option 2 (max 200 chars, different angle)",
    "First personalized WhatsApp message option 3 (max 200 chars, value-focused)"
  ]
}

Rules:
- Score should reflect likelihood to convert: 80+ = hot, 50-79 = warm, <50 = cold
- For high-value industries (real estate, financial services, legal, coaching, healthcare, ecommerce, marketing agencies), adjust scoring to reflect higher ticket values
- Tags should be lowercase, hyphenated (e.g., "budget-aware", "decision-ready", "high-value")
- Suggestions should be personalized, professional, and include the lead's name
- Suggestions should be ready to send via WhatsApp (concise, conversational, industry-appropriate)
- Return ONLY the JSON, no markdown, no code blocks, no explanations`

  try {
    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini', // Using mini for cost efficiency
      messages: [
        {
          role: 'system',
          content: 'You are an expert SMB sales lead scoring assistant. Always return valid JSON only, no markdown formatting. Keep the suggestions concise and to the point.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 1000,
      response_format: { type: 'json_object' },
    })

    const content = response.choices[0]?.message?.content

    if (!content) {
      throw new Error('No response from OpenAI')
    }

    // Parse JSON response
    let result: AIScoreResult
    try {
      result = JSON.parse(content)
    } catch (parseError) {
      // Fallback scoring if JSON parsing fails
      console.error('Failed to parse OpenAI response:', content)
      result = calculateFallbackScore(formData)
    }

    // Validate and normalize result
    if (typeof result.score !== 'number' || result.score < 0 || result.score > 100) {
      result = calculateFallbackScore(formData)
    }

    if (!Array.isArray(result.tags)) {
      result.tags = []
    }

    if (!Array.isArray(result.suggestions) || result.suggestions.length < 3) {
      result.suggestions = generateFallbackSuggestions(formData)
    }

    // Evict entries if cache is getting too large
    evictIfNeeded()

    // Cache the result
    accessCounter++
    scoreCache.set(cacheKey, result)
    cacheTimestamps.set(cacheKey, Date.now())
    cacheAccessOrder.set(cacheKey, accessCounter)

    // Log token usage for cost tracking
    const tokensUsed = response.usage?.total_tokens || 0
    console.log(`[OpenAI] Tokens used: ${tokensUsed} for workspace scoring`)

    return result
  } catch (error) {
    console.error('OpenAI scoring error:', error)
    // Return fallback score on error
    return calculateFallbackScore(formData)
  }
}

/**
 * Fallback scoring when OpenAI fails
 */
const calculateFallbackScore = (formData: AIFormData): AIScoreResult => {
  let score = 50 // Base score

  // Budget scoring (check multiple possible field names)
  const budget = formData.budgetRange || formData.loanAmount || ''
  if (budget.includes('₹50k+') || budget.includes('₹50L+') || budget.includes('₹2Cr+') || budget.includes('₹5L+') || budget.includes('₹2L+')) {
    score += 30
  } else if (budget.includes('₹20-50k') || budget.includes('₹50L-1Cr') || budget.includes('₹1Cr-2Cr') || budget.includes('₹2L-5L') || budget.includes('₹1L-2L')) {
    score += 25
  } else if (budget.includes('₹5-20k') || budget.includes('₹50k-2L') || budget.includes('₹25k-1L')) {
    score += 15
  } else if (budget.includes('<₹5k') || budget.includes('<₹50k') || budget.includes('<₹25k')) {
    score += 5
  }

  // Timeline/Urgency scoring
  const timeline = formData.timeline || formData.urgency || formData.consultationDate || formData.preferredDate || ''
  if (timeline.includes('Today') || timeline.includes('Immediate') || timeline.includes('Emergency') || timeline.includes('Urgent')) {
    score += 25
  } else if (timeline.includes('This Week') || timeline.includes('1-2 Months')) {
    score += 20
  } else if (timeline.includes('This Month') || timeline.includes('2-3 Months')) {
    score += 10
  }

  // Decision maker scoring
  const decision = formData.decisionMaker || ''
  if (decision === 'Yes' || decision.includes('Decision')) {
    score += 20
  } else if (decision.includes('Joint') || decision.includes('Spouse')) {
    score += 10
  }

  // Industry-specific bonus for high-value industries
  if (formData.industry && ['real_estate', 'financial_services', 'legal_services', 'coaching', 'healthcare', 'ecommerce', 'marketing_agency'].includes(formData.industry)) {
    score += 5 // Bonus for high-value industries
  }

  // Clamp score to 0-100
  score = Math.max(0, Math.min(100, score))

  // Determine tags
  const tags: string[] = []
  if (score >= 80) tags.push('hot')
  else if (score >= 50) tags.push('warm')
  else tags.push('cold')

  if (budget.includes('₹50k+') || budget.includes('₹50L+') || budget.includes('₹2Cr+') || budget.includes('₹5L+') || budget.includes('₹2L+')) {
    tags.push('budget-aware')
  }

  if (timeline.includes('Today') || timeline.includes('Immediate') || timeline.includes('Emergency') || timeline.includes('Urgent')) {
    tags.push('urgent')
  }

  if (decision === 'Yes' || decision.includes('Decision')) {
    tags.push('decision-ready')
  }

  if (formData.industry) {
    tags.push(formData.industry.replace('_', '-'))
  }

  return {
    score,
    tags,
    suggestions: generateFallbackSuggestions(formData),
  }
}

/**
 * Generate fallback message suggestions
 */
const generateFallbackSuggestions = (formData: AIFormData): string[] => {
  const name = formData.name?.split(' ')[0] || 'there' // First name only, fallback to 'there'
  const service = formData.serviceInterested || formData.projectType || formData.serviceType || formData.caseType || formData.goal || formData.productInterest || 'our services'
  const budget = formData.budgetRange || formData.loanAmount || ''
  const timeline = formData.timeline || formData.urgency || formData.consultationDate || formData.preferredDate || ''

  return [
    `Hi ${name}! Thanks for your interest in ${service}. I'd love to help you get started. When would be a good time to chat?`,
    `Hello ${name}! I saw you're interested in ${service}${budget ? ` with a ${budget} budget` : ''}. Let's discuss how we can help you achieve your goals!`,
    `Hi ${name}! Great to hear about your interest in ${service}.${timeline ? ` I have some options that might work for your timeline (${timeline}).` : ''} Can we schedule a quick call?`,
  ]
}

/**
 * Converts lead data to AIFormData format for fallback suggestions
 */
const convertLeadDataToFormData = (leadData: {
  name: string
  phone: string
  email?: string
  serviceInterested?: string
  budgetRange?: string
  timeline?: string
}): AIFormData => {
  return {
    name: leadData.name,
    phone: leadData.phone,
    email: leadData.email || '',
    serviceInterested: leadData.serviceInterested || 'Service',
    budgetRange: leadData.budgetRange || 'Not specified',
    timeline: leadData.timeline || 'Not specified',
    decisionMaker: 'Yes',
    freeText: '',
  }
}

/**
 * Generate follow-up messages for an existing lead
 */
export const generateFollowups = async (leadData: {
  name: string
  phone: string
  email?: string
  serviceInterested?: string
  budgetRange?: string
  timeline?: string
  previousMessages?: string[]
}): Promise<string[]> => {
  const client = getOpenAIClient()

  const prompt = `Generate 3 personalized WhatsApp follow-up messages for this lead:

Name: ${leadData.name}
Service: ${leadData.serviceInterested || 'Not specified'}
Budget: ${leadData.budgetRange || 'Not specified'}
Timeline: ${leadData.timeline || 'Not specified'}
${leadData.previousMessages ? `Previous messages: ${leadData.previousMessages.join(' | ')}` : ''}

Return ONLY a valid JSON object:
{
  "messages": [
    "Message 1 (max 160 chars, friendly and personalized)",
    "Message 2 (max 160 chars, different angle)",
    "Message 3 (max 160 chars, value-focused)"
  ]
}`

  try {
    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an expert SMB sales assistant. Generate concise, friendly WhatsApp messages. Return valid JSON only.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.8,
      max_tokens: 300,
      response_format: { type: 'json_object' },
    })

    const content = response.choices[0]?.message?.content

    if (!content) {
      return generateFallbackSuggestions(convertLeadDataToFormData(leadData))
    }

    // Parse JSON with error handling
    let parsed: { messages?: string[] }
    try {
      parsed = JSON.parse(content)
    } catch (parseError) {
      console.error('Failed to parse OpenAI followup response:', parseError)
      return generateFallbackSuggestions(convertLeadDataToFormData(leadData))
    }

    // Validate and return messages if valid
    if (Array.isArray(parsed.messages) && parsed.messages.length >= 3) {
      return parsed.messages.slice(0, 3)
    }

    // Fallback if messages are invalid
    return generateFallbackSuggestions(convertLeadDataToFormData(leadData))
  } catch (error) {
    console.error('OpenAI followup generation error:', error)
    return generateFallbackSuggestions(convertLeadDataToFormData(leadData))
  }
}

