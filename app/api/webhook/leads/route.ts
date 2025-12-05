import { NextRequest, NextResponse } from 'next/server'
import { createServerAdminClient } from '@/lib/supabase-server'
import { webhookLeadSchema } from '@/lib/schemas'
import {
  findWorkspaceByApiKey,
  assignSalespersonRoundRobin,
  getSalespersonDetails,
  sendWhatsAppMessage,
  sendEmail,
} from '@/lib/api-helpers'

/**
 * Creates a professional HTML email template for lead notifications
 */
const createLeadEmailTemplate = ({
  leadName,
  leadPhone,
  leadEmail,
  leadSource,
  leadCampaign,
  leadId,
  leadStatus,
  dashboardUrl,
}: {
  leadName: string
  leadPhone: string
  leadEmail?: string | null
  leadSource: string
  leadCampaign?: string | null
  leadId: string
  leadStatus: string
  dashboardUrl: string
}): string => {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Lead Assigned</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f5f5f5;">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <!-- Header -->
          <tr>
            <td style="padding: 32px 32px 24px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 600; text-align: center;">
                🎯 New Lead Assigned
              </h1>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 32px;">
              <p style="margin: 0 0 24px; color: #374151; font-size: 16px; line-height: 1.6;">
                A new lead has been assigned to you. Here are the details:
              </p>
              
              <table role="presentation" style="width: 100%; border-collapse: collapse; margin-bottom: 24px; background-color: #f9fafb; border-radius: 6px; overflow: hidden;">
                <tr>
                  <td style="padding: 16px; border-bottom: 1px solid #e5e7eb;">
                    <strong style="color: #111827; font-size: 14px; display: block; margin-bottom: 4px;">Name</strong>
                    <span style="color: #6b7280; font-size: 16px;">${escapeHtml(leadName)}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 16px; border-bottom: 1px solid #e5e7eb;">
                    <strong style="color: #111827; font-size: 14px; display: block; margin-bottom: 4px;">Phone</strong>
                    <a href="tel:${escapeHtml(leadPhone)}" style="color: #667eea; font-size: 16px; text-decoration: none;">${escapeHtml(leadPhone)}</a>
                  </td>
                </tr>
                ${leadEmail ? `
                <tr>
                  <td style="padding: 16px; border-bottom: 1px solid #e5e7eb;">
                    <strong style="color: #111827; font-size: 14px; display: block; margin-bottom: 4px;">Email</strong>
                    <a href="mailto:${escapeHtml(leadEmail)}" style="color: #667eea; font-size: 16px; text-decoration: none;">${escapeHtml(leadEmail)}</a>
                  </td>
                </tr>
                ` : ''}
                <tr>
                  <td style="padding: 16px; border-bottom: 1px solid #e5e7eb;">
                    <strong style="color: #111827; font-size: 14px; display: block; margin-bottom: 4px;">Source</strong>
                    <span style="color: #6b7280; font-size: 16px;">${escapeHtml(leadSource)}</span>
                  </td>
                </tr>
                ${leadCampaign ? `
                <tr>
                  <td style="padding: 16px; border-bottom: 1px solid #e5e7eb;">
                    <strong style="color: #111827; font-size: 14px; display: block; margin-bottom: 4px;">Campaign</strong>
                    <span style="color: #6b7280; font-size: 16px;">${escapeHtml(leadCampaign)}</span>
                  </td>
                </tr>
                ` : ''}
                <tr>
                  <td style="padding: 16px;">
                    <strong style="color: #111827; font-size: 14px; display: block; margin-bottom: 4px;">Status</strong>
                    <span style="display: inline-block; padding: 4px 12px; background-color: #dbeafe; color: #1e40af; border-radius: 12px; font-size: 14px; font-weight: 500;">${escapeHtml(leadStatus)}</span>
                  </td>
                </tr>
              </table>
              
              <!-- CTA Button -->
              <table role="presentation" style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="text-align: center; padding-top: 8px;">
                    <a href="${escapeHtml(dashboardUrl)}" style="display: inline-block; padding: 12px 32px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 6px rgba(102, 126, 234, 0.3);">
                      View Lead in Dashboard
                    </a>
                  </td>
                </tr>
              </table>
              
              <p style="margin: 24px 0 0; color: #9ca3af; font-size: 12px; text-align: center; line-height: 1.5;">
                Lead ID: <code style="background-color: #f3f4f6; padding: 2px 6px; border-radius: 4px; font-size: 11px;">${escapeHtml(leadId)}</code>
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 24px 32px; background-color: #f9fafb; border-top: 1px solid #e5e7eb; border-radius: 0 0 8px 8px;">
              <p style="margin: 0; color: #6b7280; font-size: 12px; text-align: center; line-height: 1.5;">
                This is an automated notification from Lead Router.<br>
                Please respond to this lead as soon as possible.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim()
}

/**
 * Escapes HTML to prevent XSS attacks
 */
const escapeHtml = (text: string | null | undefined): string => {
  if (!text) return ''
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  }
  return text.replace(/[&<>"']/g, (m) => map[m])
}

export async function POST(request: NextRequest) {
  try {
    // Get API key from header
    const apiKey = request.headers.get('x-api-key') || request.headers.get('api-key')

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key is required. Provide it in x-api-key or api-key header.' },
        { status: 401 }
      )
    }

    // Find workspace by API key
    const workspaceId = await findWorkspaceByApiKey(apiKey)

    if (!workspaceId) {
      return NextResponse.json(
        { error: 'Invalid API key. No workspace found.' },
        { status: 401 }
      )
    }

    // Parse form data
    const formData = await request.formData()
    const rawData = {
      name: formData.get('name')?.toString() || '',
      phone: formData.get('phone')?.toString() || '',
      email: formData.get('email')?.toString(),
      source: formData.get('source')?.toString() || 'web',
      campaign: formData.get('campaign')?.toString(),
    }

    // Validate with Zod
    const validationResult = webhookLeadSchema.safeParse(rawData)

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: validationResult.error.issues,
        },
        { status: 400 }
      )
    }

    const leadData = validationResult.data

    // Auto-assign salesperson (round-robin)
    const ownerId = await assignSalespersonRoundRobin(workspaceId)

    // Insert lead to Supabase
    const supabase = createServerAdminClient()

    const { data: lead, error: insertError } = await supabase
      .from('leads')
      .insert({
        workspace_id: workspaceId,
        name: leadData.name,
        phone: leadData.phone,
        email: leadData.email,
        source: leadData.source,
        campaign: leadData.campaign,
        owner_id: ownerId,
        status: 'new',
      })
      .select()
      .single()

    if (insertError || !lead) {
      console.error('Error inserting lead:', insertError)
      return NextResponse.json(
        { error: 'Failed to create lead', details: insertError?.message },
        { status: 500 }
      )
    }

    // Get salesperson details for notifications
    if (ownerId) {
      const salesperson = await getSalespersonDetails(ownerId)

      if (salesperson) {
        // Send WhatsApp notification
        if (salesperson.whatsapp) {
          const whatsappMessage = `New lead: ${leadData.name} ${leadData.phone}. Reply now!`
          await sendWhatsAppMessage(salesperson.whatsapp, whatsappMessage)
        }

        // Send email notification
        if (salesperson.email) {
          const emailSubject = `🎯 New Lead Assigned: ${leadData.name}`
          const emailHtml = createLeadEmailTemplate({
            leadName: leadData.name,
            leadPhone: leadData.phone,
            leadEmail: leadData.email,
            leadSource: leadData.source,
            leadCampaign: leadData.campaign,
            leadId: lead.id,
            leadStatus: 'New',
            dashboardUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard`,
          })
          await sendEmail(salesperson.email, emailSubject, emailHtml)
        }
      }
    }

    return NextResponse.json(
      {
        success: true,
        lead: {
          id: lead.id,
          name: lead.name,
          phone: lead.phone,
          email: lead.email,
          status: lead.status,
          owner_id: lead.owner_id,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

