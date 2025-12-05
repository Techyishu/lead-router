import { NextRequest, NextResponse } from 'next/server'
import { createServerAdminClient } from '@/lib/supabase-server'
import {
  aiLeadFormSchema,
  realEstateFormSchema,
  marketingAgencyFormSchema,
  financialServicesFormSchema,
  legalServicesFormSchema,
  coachingFormSchema,
  healthcareFormSchema,
  ecommerceFormSchema,
  type IndustryType,
} from '@/lib/schemas'
import { scoreLead } from '@/lib/openai'
import {
  assignSalespersonRoundRobin,
  getSalespersonDetails,
  sendWhatsAppMessage,
  sendEmail,
} from '@/lib/api-helpers'

/**
 * Creates an enhanced HTML email template for AI-scored lead notifications
 */
const createAILeadEmailTemplate = ({
  leadName,
  leadPhone,
  leadEmail,
  leadSource,
  leadCampaign,
  leadId,
  leadStatus,
  aiScore,
  aiTags,
  aiSuggestions,
  formAnswers,
  dashboardUrl,
}: {
  leadName: string
  leadPhone: string
  leadEmail?: string | null
  leadSource: string
  leadCampaign?: string | null
  leadId: string
  leadStatus: string
  aiScore: number
  aiTags: string[]
  aiSuggestions: string[]
  formAnswers: Record<string, unknown>
  dashboardUrl: string
}): string => {
  const scoreColor = aiScore >= 80 ? '#dc2626' : aiScore >= 50 ? '#f59e0b' : '#6b7280'
  const scoreLabel = aiScore >= 80 ? '🔥 HOT' : aiScore >= 50 ? '🟡 WARM' : '❄️ COLD'

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${scoreLabel} Lead Assigned</title>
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
                ${scoreLabel} Lead Assigned (Score: ${aiScore}/100)
              </h1>
            </td>
          </tr>
          
          <!-- AI Score Badge -->
          <tr>
            <td style="padding: 24px 32px 16px; text-align: center;">
              <div style="display: inline-block; background-color: ${scoreColor}15; border: 2px solid ${scoreColor}; border-radius: 8px; padding: 12px 24px;">
                <div style="font-size: 32px; font-weight: 700; color: ${scoreColor}; margin-bottom: 4px;">
                  ${aiScore}/100
                </div>
                <div style="font-size: 12px; color: ${scoreColor}; text-transform: uppercase; letter-spacing: 1px;">
                  AI Lead Score
                </div>
              </div>
            </td>
          </tr>

          <!-- Tags -->
          ${aiTags.length > 0 ? `
          <tr>
            <td style="padding: 0 32px 16px; text-align: center;">
              <div style="display: flex; flex-wrap: wrap; gap: 8px; justify-content: center;">
                ${aiTags.map(tag => `
                  <span style="display: inline-block; background-color: #f3f4f6; color: #374151; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 500;">
                    ${escapeHtml(tag)}
                  </span>
                `).join('')}
              </div>
            </td>
          </tr>
          ` : ''}
          
          <!-- Content -->
          <tr>
            <td style="padding: 16px 32px 24px;">
              <p style="margin: 0 0 24px; color: #374151; font-size: 16px; line-height: 1.6;">
                A new AI-scored lead has been assigned to you. Here are the details:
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
                    <a href="tel:${leadPhone}" style="color: #2563eb; text-decoration: none; font-size: 16px;">${escapeHtml(leadPhone)}</a>
                  </td>
                </tr>
                ${leadEmail ? `
                <tr>
                  <td style="padding: 16px; border-bottom: 1px solid #e5e7eb;">
                    <strong style="color: #111827; font-size: 14px; display: block; margin-bottom: 4px;">Email</strong>
                    <a href="mailto:${leadEmail}" style="color: #2563eb; text-decoration: none; font-size: 16px;">${escapeHtml(leadEmail)}</a>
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
                  <td style="padding: 16px;">
                    <strong style="color: #111827; font-size: 14px; display: block; margin-bottom: 4px;">Campaign</strong>
                    <span style="color: #6b7280; font-size: 16px;">${escapeHtml(leadCampaign)}</span>
                  </td>
                </tr>
                ` : ''}
              </table>

              <!-- Form Answers -->
              ${Object.keys(formAnswers).length > 0 ? `
              <div style="margin-bottom: 24px;">
                <h3 style="margin: 0 0 12px; color: #111827; font-size: 16px; font-weight: 600;">Form Details:</h3>
                <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f9fafb; border-radius: 6px; overflow: hidden;">
                  ${Object.entries(formAnswers).map(([key, value]) => `
                    <tr>
                      <td style="padding: 12px 16px; border-bottom: 1px solid #e5e7eb;">
                        <strong style="color: #111827; font-size: 13px; display: block; margin-bottom: 4px;">${escapeHtml(key.replace(/([A-Z])/g, ' $1').trim())}</strong>
                        <span style="color: #6b7280; font-size: 14px;">${escapeHtml(String(value))}</span>
                      </td>
                    </tr>
                  `).join('')}
                </table>
              </div>
              ` : ''}

              <!-- AI Suggestions -->
              ${aiSuggestions.length > 0 ? `
              <div style="margin-bottom: 24px;">
                <h3 style="margin: 0 0 12px; color: #111827; font-size: 16px; font-weight: 600;">💬 AI-Generated First Messages:</h3>
                <div style="background-color: #eff6ff; border-left: 4px solid #2563eb; padding: 16px; border-radius: 4px;">
                  ${aiSuggestions.map((suggestion, index) => `
                    <div style="margin-bottom: ${index < aiSuggestions.length - 1 ? '12px' : '0'};">
                      <div style="display: flex; align-items: flex-start; gap: 8px;">
                        <span style="display: inline-block; background-color: #2563eb; color: #ffffff; width: 24px; height: 24px; border-radius: 50%; text-align: center; line-height: 24px; font-size: 12px; font-weight: 600; flex-shrink: 0;">
                          ${index + 1}
                        </span>
                        <p style="margin: 0; color: #1e40af; font-size: 14px; line-height: 1.5;">
                          "${escapeHtml(suggestion)}"
                        </p>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
              ` : ''}
              
              <!-- CTA Button -->
              <div style="text-align: center; margin-top: 32px;">
                <a href="${dashboardUrl}/leads" style="display: inline-block; background-color: #2563eb; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: 600; font-size: 14px;">
                  View Lead in Dashboard
                </a>
              </div>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="padding: 24px 32px; background-color: #f9fafb; border-top: 1px solid #e5e7eb; border-radius: 0 0 8px 8px; text-align: center;">
              <p style="margin: 0; color: #6b7280; font-size: 12px;">
                Powered by AI LeadFlow • Lead ID: ${leadId}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `
}

const escapeHtml = (text: string): string => {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  }
  return text.replace(/[&<>"']/g, (m) => map[m])
}

/**
 * Safely gets a form field value from formAnswers
 */
const getFormField = (formAnswers: Record<string, unknown>, field: string): string | undefined => {
  const value = formAnswers[field]
  return value ? String(value) : undefined
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ workspace_id: string }> }
) {
  try {
    const { workspace_id } = await params

    // Validate workspace_id is UUID
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(workspace_id)) {
      return NextResponse.json(
        { error: 'Invalid workspace ID format' },
        { status: 400 }
      )
    }

    // Parse and validate request body
    const body = await request.json()
    const { industry, formVariant, ...formFields } = body

    // Select appropriate schema based on industry
    let validationResult
    if (industry === 'real_estate') {
      validationResult = realEstateFormSchema.safeParse(formFields)
    } else if (industry === 'marketing_agency') {
      validationResult = marketingAgencyFormSchema.safeParse(formFields)
    } else if (industry === 'financial_services') {
      validationResult = financialServicesFormSchema.safeParse(formFields)
    } else if (industry === 'legal_services') {
      validationResult = legalServicesFormSchema.safeParse(formFields)
    } else if (industry === 'coaching') {
      validationResult = coachingFormSchema.safeParse(formFields)
    } else if (industry === 'healthcare') {
      validationResult = healthcareFormSchema.safeParse(formFields)
    } else if (industry === 'ecommerce') {
      validationResult = ecommerceFormSchema.safeParse(formFields)
    } else {
      // Fallback to generic schema
      validationResult = aiLeadFormSchema.safeParse(formFields)
    }

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: validationResult.error.issues,
        },
        { status: 400 }
      )
    }

    const formData = {
      ...validationResult.data,
      industry: industry as IndustryType | undefined,
      formVariant,
    }

    // Score lead using OpenAI
    let aiResult
    try {
      aiResult = await scoreLead(formData)
    } catch (error) {
      console.error('AI scoring error:', error)
      // Continue with fallback score
      aiResult = {
        score: 50,
        tags: ['warm'],
        suggestions: [
          `Hi ${formData.name.split(' ')[0]}! Thanks for your interest. I'd love to help you get started.`,
          `Hello ${formData.name.split(' ')[0]}! Let's discuss how we can help you achieve your goals.`,
          `Hi ${formData.name.split(' ')[0]}! Can we schedule a quick call to discuss your needs?`,
        ],
      }
    }

    // Determine assignment strategy based on AI score
    let ownerId: string | null = null
    if (aiResult.score > 80) {
      // Hot lead: Assign to best salesperson (first available, or round-robin)
      ownerId = await assignSalespersonRoundRobin(workspace_id)
    } else if (aiResult.score >= 50) {
      // Warm lead: Normal round-robin
      ownerId = await assignSalespersonRoundRobin(workspace_id)
    } else {
      // Cold lead: Nurture queue (no assignment, email only)
      ownerId = null
    }

    // Insert lead to Supabase
    const supabase = createServerAdminClient()

    // Extract all form fields for storage (excluding industry/formVariant which are stored separately)
    const { industry: storedIndustry, formVariant: storedFormVariant, ...formAnswers } = formData

    // Get campaign from various possible field names across different industries
    const campaign = 
      getFormField(formAnswers, 'serviceInterested') ||
      getFormField(formAnswers, 'projectType') ||
      getFormField(formAnswers, 'serviceType') ||
      getFormField(formAnswers, 'caseType') ||
      getFormField(formAnswers, 'goal') ||
      getFormField(formAnswers, 'productInterest') ||
      'AI Form'

    const { data: lead, error: insertError } = await supabase
      .from('leads')
      .insert({
        workspace_id,
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        source: 'AI Smart Form',
        campaign,
        owner_id: ownerId,
        status: 'new',
        industry: storedIndustry,
        ai_score: aiResult.score,
        ai_tags: aiResult.tags,
        ai_first_message_suggestions: aiResult.suggestions,
        form_answers: {
          ...formAnswers,
          formVariant: storedFormVariant,
        },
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

    // Send notifications based on score
    if (ownerId) {
      const salesperson = await getSalespersonDetails(ownerId)

      if (salesperson) {
        // WhatsApp notification (only for hot/warm leads)
        if (salesperson.whatsapp && aiResult.score >= 50) {
          const scoreEmoji = aiResult.score >= 80 ? '🔥' : aiResult.score >= 50 ? '🟡' : '❄️'
          const scoreLabel = aiResult.score >= 80 ? 'HOT' : 'WARM'
          
          const budgetRange = getFormField(formAnswers, 'budgetRange')
          const timeline = getFormField(formAnswers, 'timeline')
          
          let whatsappMessage = `${scoreEmoji} ${scoreLabel} LEAD (Score: ${aiResult.score}/100)\n\n`
          whatsappMessage += `👤 ${formData.name} | 📱 ${formData.phone}\n`
          if (budgetRange || timeline) {
            whatsappMessage += `💰 ${budgetRange || 'N/A'} | ⏰ ${timeline || 'N/A'}\n`
          }
          if (aiResult.tags.length > 0) {
            whatsappMessage += `AI Tags: ${aiResult.tags.join(', ')}\n`
          }
          whatsappMessage += `\nSuggested replies (tap to send):\n`
          aiResult.suggestions.forEach((suggestion, index) => {
            whatsappMessage += `${index + 1}️⃣ "${suggestion}"\n`
          })

          await sendWhatsAppMessage(salesperson.whatsapp, whatsappMessage)
        }

        // Email notification (always send)
        if (salesperson.email) {
          const emailSubject = `${aiResult.score >= 80 ? '🔥' : aiResult.score >= 50 ? '🟡' : '❄️'} ${aiResult.score >= 80 ? 'HOT' : aiResult.score >= 50 ? 'WARM' : 'COLD'} Lead (${aiResult.score}/100): ${formData.name}`
          const emailHtml = createAILeadEmailTemplate({
            leadName: formData.name,
            leadPhone: formData.phone,
            leadEmail: formData.email,
            leadSource: 'AI Smart Form',
            leadCampaign: campaign,
            leadId: lead.id,
            leadStatus: 'New',
            aiScore: aiResult.score,
            aiTags: aiResult.tags,
            aiSuggestions: aiResult.suggestions,
            formAnswers: Object.fromEntries(
              Object.entries(formAnswers).map(([key, value]) => [
                key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
                value
              ])
            ),
            dashboardUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard`,
          })
          await sendEmail(salesperson.email, emailSubject, emailHtml)
        }
      }
    } else if (aiResult.score < 50) {
      // Cold lead: Send to workspace owner for nurture queue
      const { data: workspace } = await supabase
        .from('workspaces')
        .select('owner, profiles!workspaces_owner_fkey(email)')
        .eq('id', workspace_id)
        .single()

      if (workspace && workspace.profiles && 'email' in workspace.profiles && workspace.profiles.email) {
        const emailSubject = `❄️ Cold Lead Added to Nurture Queue: ${formData.name}`
        const emailHtml = createAILeadEmailTemplate({
          leadName: formData.name,
          leadPhone: formData.phone,
          leadEmail: formData.email,
          leadSource: 'AI Smart Form',
          leadCampaign: campaign,
          leadId: lead.id,
          leadStatus: 'New',
          aiScore: aiResult.score,
          aiTags: aiResult.tags,
          aiSuggestions: aiResult.suggestions,
          formAnswers: Object.fromEntries(
            Object.entries(formAnswers).map(([key, value]) => [
              key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
              value
            ])
          ),
          dashboardUrl: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/dashboard`,
        })
        await sendEmail(workspace.profiles.email as string, emailSubject, emailHtml)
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
          ai_score: lead.ai_score,
          ai_tags: lead.ai_tags,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('AI lead form error:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

