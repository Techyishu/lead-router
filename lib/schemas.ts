import { z } from 'zod'

/**
 * Reusable Indian phone number validation schema
 * Accepts +91XXXXXXXXXX, 91XXXXXXXXXX, 0XXXXXXXXXX, or XXXXXXXXXX (10 digits)
 */
export const indianPhoneValidation = z.string().min(1, 'Phone is required').refine(
  (phone) => {
    const cleaned = phone.replace(/\s+/g, '')
    return /^(\+91|91|0)?[6-9][0-9]{9}$/.test(cleaned)
  },
  { message: 'Invalid Indian phone number format' }
)

/**
 * Schema for creating a new lead
 */
export const createLeadSchema = z.object({
  workspace_id: z.string().uuid('Invalid workspace ID'),
  source: z.string().optional(),
  campaign: z.string().optional(),
  name: z.string().min(1, 'Name must not be empty').optional(),
  phone: z.string().optional(),
  email: z.string().email('Invalid email address').optional(),
  owner_id: z.string().uuid('Invalid owner ID').optional().nullable(),
  status: z
    .enum(['new', 'contacted', 'qualified', 'converted', 'lost'])
    .default('new')
    .optional(),
  due_at: z.string().datetime().optional().nullable(),
})

export type CreateLeadInput = z.infer<typeof createLeadSchema>

/**
 * Schema for user profile
 */
export const userProfileSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email('Invalid email address').optional().nullable(),
  name: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  role: z.string().default('user'),
})

export type UserProfile = z.infer<typeof userProfileSchema>

/**
 * Schema for updating user profile
 */
export const updateUserProfileSchema = z.object({
  email: z.string().email('Invalid email address').optional(),
  name: z.string().optional(),
  phone: z.string().optional(),
  role: z.string().optional(),
})

export type UpdateUserProfileInput = z.infer<typeof updateUserProfileSchema>

/**
 * Schema for webhook lead creation (form data)
 */
export const webhookLeadSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: z.string().min(1, 'Phone is required'),
  email: z.string().email('Invalid email address').optional(),
  source: z.string().default('web'),
  campaign: z.string().optional(),
})

export type WebhookLeadInput = z.infer<typeof webhookLeadSchema>

/**
 * Schema for creating a workspace
 */
export const createWorkspaceSchema = z.object({
  name: z.string().min(1, 'Workspace name is required'),
  owner_id: z.string().uuid('Invalid owner ID'),
  salesperson_name: z.string().min(1, 'Salesperson name is required'),
  salesperson_email: z.string().email('Invalid salesperson email').optional(),
  salesperson_whatsapp: z.string().optional(),
})

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>

/**
 * Schema for pagination
 */
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export type PaginationInput = z.infer<typeof paginationSchema>

/**
 * Schema for login
 */
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export type LoginInput = z.infer<typeof loginSchema>

/**
 * Schema for signup
 */
export const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(1, 'Name is required').optional(),
})

export type SignupInput = z.infer<typeof signupSchema>

/**
 * Schema for password reset request
 */
export const passwordResetRequestSchema = z.object({
  email: z.string().email('Invalid email address'),
})

export type PasswordResetRequestInput = z.infer<typeof passwordResetRequestSchema>

/**
 * Schema for password reset confirmation
 */
export const passwordResetConfirmSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export type PasswordResetConfirmInput = z.infer<typeof passwordResetConfirmSchema>

/**
 * Schema for creating/updating a salesperson
 */
export const salespersonSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address').optional().nullable(),
  whatsapp: z.string().optional().nullable(),
})

export type SalespersonInput = z.infer<typeof salespersonSchema>

/**
 * Schema for AI-powered lead form submission
 */
export const aiLeadFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: indianPhoneValidation,
  email: z.string().email('Invalid email address'),
  serviceInterested: z.enum(['Clinic Booking', 'Salon Appt', 'Coaching', 'Real Estate', 'Custom']),
  budgetRange: z.enum(['<₹5k', '₹5-20k', '₹20-50k', '₹50k+', "Don't Know"]),
  timeline: z.enum(['Today', 'This Week', 'This Month', '3+ Months']),
  decisionMaker: z.enum(['Yes', 'No', 'Myself + Spouse']),
  freeText: z.string().min(10, 'Please provide at least 10 characters about your needs').max(500, 'Maximum 500 characters allowed'),
  preferredPaymentMethod: z.string().optional(),
})

export type AILeadFormInput = z.infer<typeof aiLeadFormSchema>

/**
 * Industry types for high-value SMBs
 */
export const industryTypes = [
  'real_estate',
  'marketing_agency',
  'financial_services',
  'legal_services',
  'coaching',
  'healthcare',
  'ecommerce',
] as const

export type IndustryType = (typeof industryTypes)[number]

/**
 * Industry-specific form schemas
 */

// Real Estate
export const realEstateFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: indianPhoneValidation,
  email: z.string().email('Invalid email address'),
  budgetRange: z.enum(['<₹50L', '₹50L-1Cr', '₹1Cr-2Cr', '₹2Cr+', "Don't Know"]),
  location: z.string().min(1, 'Location is required'),
  propertyType: z.enum(['Residential', 'Commercial', 'Plot', 'Villa', 'Apartment']),
  timeline: z.enum(['Immediate', '1-3 Months', '3-6 Months', '6+ Months']),
  decisionMaker: z.enum(['Yes', 'No', 'Joint Decision']),
  additionalInfo: z.string().min(10, 'Please provide at least 10 characters').max(500, 'Maximum 500 characters allowed'),
})

// Marketing/Digital Agency
export const marketingAgencyFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: indianPhoneValidation,
  email: z.string().email('Invalid email address'),
  projectType: z.enum(['SEO/SEM', 'Social Media', 'Content Marketing', 'Branding', 'Full Service', 'Other']),
  budgetRange: z.enum(['<₹50k', '₹50k-2L', '₹2L-5L', '₹5L+', "Don't Know"]),
  timeline: z.enum(['Immediate', '1-2 Months', '2-3 Months', '3+ Months']),
  companySize: z.enum(['1-10', '11-50', '51-200', '200+']),
  additionalInfo: z.string().min(10, 'Please provide at least 10 characters').max(500, 'Maximum 500 characters allowed'),
})

// Financial Services
export const financialServicesFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: indianPhoneValidation,
  email: z.string().email('Invalid email address'),
  serviceType: z.enum(['Loan', 'Insurance', 'Investment', 'Tax Planning', 'Other']),
  loanAmount: z.enum(['<₹5L', '₹5L-25L', '₹25L-50L', '₹50L+', 'Not Applicable']),
  creditScore: z.enum(['Excellent (750+)', 'Good (700-749)', 'Fair (650-699)', 'Below 650', 'Not Sure']),
  urgency: z.enum(['Immediate', 'This Week', 'This Month', 'Planning Ahead']),
  contactPreference: z.enum(['Phone', 'Email', 'WhatsApp', 'Any']),
  additionalInfo: z.string().min(10, 'Please provide at least 10 characters').max(500, 'Maximum 500 characters allowed'),
})

// Legal Services
export const legalServicesFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: indianPhoneValidation,
  email: z.string().email('Invalid email address'),
  caseType: z.enum(['Corporate Law', 'Criminal', 'Family Law', 'Property', 'IP/Trademark', 'Other']),
  urgency: z.enum(['Urgent (Within 24hrs)', 'This Week', 'This Month', 'Planning']),
  consultationDate: z.enum(['Today', 'This Week', 'This Month', 'Flexible']),
  budgetRange: z.enum(['<₹25k', '₹25k-1L', '₹1L-5L', '₹5L+', "Don't Know"]),
  additionalInfo: z.string().min(10, 'Please provide at least 10 characters').max(500, 'Maximum 500 characters allowed'),
})

// Coaching & Training
export const coachingFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: indianPhoneValidation,
  email: z.string().email('Invalid email address'),
  goal: z.enum(['Career Growth', 'Business Growth', 'Personal Development', 'Leadership', 'Sales Training', 'Other']),
  timeline: z.enum(['Immediate', '1-2 Months', '2-3 Months', '3+ Months']),
  preferredMode: z.enum(['Online', 'In-Person', 'Hybrid', 'Flexible']),
  budgetRange: z.enum(['<₹25k', '₹25k-1L', '₹1L-2L', '₹2L+', "Don't Know"]),
  additionalInfo: z.string().min(10, 'Please provide at least 10 characters').max(500, 'Maximum 500 characters allowed'),
})

// Healthcare Providers
export const healthcareFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: indianPhoneValidation,
  email: z.string().email('Invalid email address'),
  serviceType: z.enum(['Consultation', 'Diagnostics', 'Treatment', 'Health Checkup', 'Second Opinion', 'Other']),
  insuranceVerified: z.enum(['Yes', 'No', 'Not Sure']),
  urgency: z.enum(['Emergency', 'Urgent (This Week)', 'This Month', 'Routine']),
  preferredDate: z.enum(['Today', 'This Week', 'This Month', 'Flexible']),
  additionalInfo: z.string().min(10, 'Please provide at least 10 characters').max(500, 'Maximum 500 characters allowed'),
})

// E-commerce Sellers (B2B)
export const ecommerceFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: indianPhoneValidation,
  email: z.string().email('Invalid email address'),
  productInterest: z.enum(['Inventory Management', 'Payment Gateway', 'Shipping Solutions', 'Marketing Tools', 'Full Platform', 'Other']),
  orderVolume: z.enum(['<100/month', '100-500/month', '500-2000/month', '2000+/month']),
  timeline: z.enum(['Immediate', '1-2 Months', '2-3 Months', '3+ Months']),
  budgetRange: z.enum(['<₹50k', '₹50k-2L', '₹2L-5L', '₹5L+', "Don't Know"]),
  additionalInfo: z.string().min(10, 'Please provide at least 10 characters').max(500, 'Maximum 500 characters allowed'),
})

export type RealEstateFormInput = z.infer<typeof realEstateFormSchema>
export type MarketingAgencyFormInput = z.infer<typeof marketingAgencyFormSchema>
export type FinancialServicesFormInput = z.infer<typeof financialServicesFormSchema>
export type LegalServicesFormInput = z.infer<typeof legalServicesFormSchema>
export type CoachingFormInput = z.infer<typeof coachingFormSchema>
export type HealthcareFormInput = z.infer<typeof healthcareFormSchema>
export type EcommerceFormInput = z.infer<typeof ecommerceFormSchema>

