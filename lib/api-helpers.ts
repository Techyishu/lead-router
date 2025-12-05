import { createServerAdminClient } from './supabase-server'
import { Resend } from 'resend'

type Salesperson = {
  id: string
  workspace_id: string
  name: string
  whatsapp: string | null
  email: string | null
}

type Lead = {
  id: string
  workspace_id: string
  source: string | null
  campaign: string | null
  name: string | null
  phone: string | null
  email: string | null
  owner_id: string | null
  status: string | null
  created_at: string | null
  due_at: string | null
}

/**
 * Finds workspace by API key from integrations table
 */
export const findWorkspaceByApiKey = async (
  apiKey: string
): Promise<string | null> => {
  const supabase = createServerAdminClient()

  const { data, error } = await supabase
    .from('integrations')
    .select('workspace_id')
    .eq('api_key', apiKey)
    .single()

  if (error || !data) {
    return null
  }

  return data.workspace_id
}

/**
 * Round-robin assignment: finds salesperson with fewest leads in the last 30 days
 */
export const assignSalespersonRoundRobin = async (
  workspaceId: string
): Promise<string | null> => {
  const supabase = createServerAdminClient()

  // Get all salespeople in the workspace
  const { data: salespeople, error: salespeopleError } = await supabase
    .from('salespeople')
    .select('id')
    .eq('workspace_id', workspaceId)

  if (salespeopleError || !salespeople || salespeople.length === 0) {
    return null
  }

  const salespersonIds = salespeople.map((sp) => sp.id)

  // Get leads from the last 30 days for each salesperson to determine round-robin assignment
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  const { data: recentLeads, error: leadsError } = await supabase
    .from('leads')
    .select('owner_id, created_at')
    .in('owner_id', salespersonIds)
    .gte('created_at', thirtyDaysAgo)
    .order('created_at', { ascending: false })

  if (leadsError) {
    // If error, just return first salesperson
    return salespersonIds[0]
  }

  // Count leads per salesperson
  const leadCounts = new Map<string, number>()
  salespersonIds.forEach((id) => leadCounts.set(id, 0))

  recentLeads?.forEach((lead) => {
    if (lead.owner_id) {
      leadCounts.set(lead.owner_id, (leadCounts.get(lead.owner_id) || 0) + 1)
    }
  })

  // Find salesperson with least leads
  let minCount = Infinity
  let assignedId: string | null = null

  leadCounts.forEach((count, id) => {
    if (count < minCount) {
      minCount = count
      assignedId = id
    }
  })

  // If all have same count, use first one
  return assignedId || salespersonIds[0]
}

/**
 * Gets salesperson details by ID
 */
export const getSalespersonDetails = async (
  salespersonId: string
): Promise<Salesperson | null> => {
  const supabase = createServerAdminClient()

  const { data, error } = await supabase
    .from('salespeople')
    .select('*')
    .eq('id', salespersonId)
    .single()

  if (error || !data) {
    return null
  }

  return data
}

/**
 * Sends WhatsApp message via Meta API
 * Uses process.env.WHATSAPP_TOKEN as per web:17 reference
 */
export const sendWhatsAppMessage = async (
  phoneNumber: string,
  message: string
): Promise<boolean> => {
  const token = process.env.WHATSAPP_TOKEN
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID

  if (!token) {
    console.error('WHATSAPP_TOKEN not configured')
    return false
  }

  if (!phoneNumberId) {
    console.error('WHATSAPP_PHONE_NUMBER_ID not configured')
    return false
  }

  // Clean phone number (remove +, spaces, etc.)
  const cleanPhone = phoneNumber.replace(/[^0-9]/g, '')

  try {
    const response = await fetch(
      `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: cleanPhone,
          type: 'text',
          text: {
            body: message,
          },
        }),
      }
    )

    if (!response.ok) {
      const error = await response.text()
      console.error('WhatsApp API error:', error)
      return false
    }

    return true
  } catch (error) {
    console.error('WhatsApp send error:', error)
    return false
  }
}

/**
 * Sends email via Resend using the official SDK
 */
export const sendEmail = async (
  to: string,
  subject: string,
  html: string
): Promise<boolean> => {
  const resendApiKey = process.env.RESEND_API_KEY

  if (!resendApiKey) {
    console.error('RESEND_API_KEY not configured')
    return false
  }

  try {
    const resend = new Resend(resendApiKey)

    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
      to,
      subject,
      html,
    })

    if (error) {
      console.error('Resend API error:', error)
      return false
    }

    console.log('Email sent successfully:', data?.id)
    return true
  } catch (error) {
    console.error('Resend send error:', error)
    return false
  }
}

