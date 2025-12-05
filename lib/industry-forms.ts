import { type IndustryType } from './schemas'

// Re-export IndustryType for convenience
export type { IndustryType }

export interface IndustryConfig {
  id: IndustryType
  name: string
  description: string
  icon: string
  color: string
  forms: FormVariant[]
}

export interface FormVariant {
  id: string
  name: string
  description: string
  fields: FormField[]
}

export interface FormField {
  name: string
  label: string
  type: 'text' | 'email' | 'tel' | 'select' | 'textarea'
  required: boolean
  options?: string[]
  placeholder?: string
  validation?: {
    min?: number
    max?: number
  }
}

export const industryConfigs: Record<IndustryType, IndustryConfig> = {
  real_estate: {
    id: 'real_estate',
    name: 'Real Estate Agencies',
    description: 'Property buyers, investors, and real estate professionals',
    icon: '🏠',
    color: 'blue',
    forms: [
      {
        id: 'property_buyer',
        name: 'Property Buyer Form',
        description: 'For individuals looking to buy property',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'budgetRange', label: 'Budget Range', type: 'select', required: true, options: ['<₹50L', '₹50L-1Cr', '₹1Cr-2Cr', '₹2Cr+', "Don't Know"] },
          { name: 'location', label: 'Preferred Location', type: 'text', required: true },
          { name: 'propertyType', label: 'Property Type', type: 'select', required: true, options: ['Residential', 'Commercial', 'Plot', 'Villa', 'Apartment'] },
          { name: 'timeline', label: 'Timeline', type: 'select', required: true, options: ['Immediate', '1-3 Months', '3-6 Months', '6+ Months'] },
          { name: 'decisionMaker', label: 'Decision Maker', type: 'select', required: true, options: ['Yes', 'No', 'Joint Decision'] },
          { name: 'additionalInfo', label: 'Additional Requirements', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
      {
        id: 'property_investor',
        name: 'Property Investor Form',
        description: 'For real estate investors and portfolio builders',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'budgetRange', label: 'Investment Budget', type: 'select', required: true, options: ['<₹50L', '₹50L-1Cr', '₹1Cr-2Cr', '₹2Cr+', "Don't Know"] },
          { name: 'location', label: 'Target Location', type: 'text', required: true },
          { name: 'propertyType', label: 'Property Type', type: 'select', required: true, options: ['Residential', 'Commercial', 'Plot', 'Villa', 'Apartment'] },
          { name: 'timeline', label: 'Investment Timeline', type: 'select', required: true, options: ['Immediate', '1-3 Months', '3-6 Months', '6+ Months'] },
          { name: 'decisionMaker', label: 'Decision Maker', type: 'select', required: true, options: ['Yes', 'No', 'Joint Decision'] },
          { name: 'additionalInfo', label: 'Investment Goals', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
      {
        id: 'property_seller',
        name: 'Property Seller Form',
        description: 'For property owners looking to sell',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'location', label: 'Property Location', type: 'text', required: true },
          { name: 'propertyType', label: 'Property Type', type: 'select', required: true, options: ['Residential', 'Commercial', 'Plot', 'Villa', 'Apartment'] },
          { name: 'budgetRange', label: 'Expected Price Range', type: 'select', required: true, options: ['<₹50L', '₹50L-1Cr', '₹1Cr-2Cr', '₹2Cr+', "Don't Know"] },
          { name: 'timeline', label: 'Selling Timeline', type: 'select', required: true, options: ['Immediate', '1-3 Months', '3-6 Months', '6+ Months'] },
          { name: 'decisionMaker', label: 'Decision Maker', type: 'select', required: true, options: ['Yes', 'No', 'Joint Decision'] },
          { name: 'additionalInfo', label: 'Property Details', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
    ],
  },
  marketing_agency: {
    id: 'marketing_agency',
    name: 'Marketing/Digital Agencies',
    description: 'Businesses seeking marketing and digital services',
    icon: '📊',
    color: 'purple',
    forms: [
      {
        id: 'seo_sem',
        name: 'SEO/SEM Services Form',
        description: 'For businesses looking for search engine optimization',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'projectType', label: 'Project Type', type: 'select', required: true, options: ['SEO/SEM', 'Social Media', 'Content Marketing', 'Branding', 'Full Service', 'Other'] },
          { name: 'budgetRange', label: 'Budget Range', type: 'select', required: true, options: ['<₹50k', '₹50k-2L', '₹2L-5L', '₹5L+', "Don't Know"] },
          { name: 'timeline', label: 'Timeline', type: 'select', required: true, options: ['Immediate', '1-2 Months', '2-3 Months', '3+ Months'] },
          { name: 'companySize', label: 'Company Size', type: 'select', required: true, options: ['1-10', '11-50', '51-200', '200+'] },
          { name: 'additionalInfo', label: 'Project Details', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
      {
        id: 'social_media',
        name: 'Social Media Marketing Form',
        description: 'For businesses seeking social media management',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'projectType', label: 'Project Type', type: 'select', required: true, options: ['SEO/SEM', 'Social Media', 'Content Marketing', 'Branding', 'Full Service', 'Other'] },
          { name: 'budgetRange', label: 'Monthly Budget', type: 'select', required: true, options: ['<₹50k', '₹50k-2L', '₹2L-5L', '₹5L+', "Don't Know"] },
          { name: 'timeline', label: 'Start Timeline', type: 'select', required: true, options: ['Immediate', '1-2 Months', '2-3 Months', '3+ Months'] },
          { name: 'companySize', label: 'Company Size', type: 'select', required: true, options: ['1-10', '11-50', '51-200', '200+'] },
          { name: 'additionalInfo', label: 'Social Media Goals', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
      {
        id: 'full_service',
        name: 'Full Service Marketing Form',
        description: 'For comprehensive marketing solutions',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'projectType', label: 'Project Type', type: 'select', required: true, options: ['SEO/SEM', 'Social Media', 'Content Marketing', 'Branding', 'Full Service', 'Other'] },
          { name: 'budgetRange', label: 'Budget Range', type: 'select', required: true, options: ['<₹50k', '₹50k-2L', '₹2L-5L', '₹5L+', "Don't Know"] },
          { name: 'timeline', label: 'Timeline', type: 'select', required: true, options: ['Immediate', '1-2 Months', '2-3 Months', '3+ Months'] },
          { name: 'companySize', label: 'Company Size', type: 'select', required: true, options: ['1-10', '11-50', '51-200', '200+'] },
          { name: 'additionalInfo', label: 'Marketing Objectives', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
    ],
  },
  financial_services: {
    id: 'financial_services',
    name: 'Financial Services',
    description: 'Loans, insurance, and financial planning services',
    icon: '💰',
    color: 'green',
    forms: [
      {
        id: 'loan_services',
        name: 'Loan Services Form',
        description: 'For individuals and businesses seeking loans',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'serviceType', label: 'Service Type', type: 'select', required: true, options: ['Loan', 'Insurance', 'Investment', 'Tax Planning', 'Other'] },
          { name: 'loanAmount', label: 'Loan Amount', type: 'select', required: true, options: ['<₹5L', '₹5L-25L', '₹25L-50L', '₹50L+', 'Not Applicable'] },
          { name: 'creditScore', label: 'Credit Score', type: 'select', required: true, options: ['Excellent (750+)', 'Good (700-749)', 'Fair (650-699)', 'Below 650', 'Not Sure'] },
          { name: 'urgency', label: 'Urgency', type: 'select', required: true, options: ['Immediate', 'This Week', 'This Month', 'Planning Ahead'] },
          { name: 'contactPreference', label: 'Contact Preference', type: 'select', required: true, options: ['Phone', 'Email', 'WhatsApp', 'Any'] },
          { name: 'additionalInfo', label: 'Additional Details', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
      {
        id: 'insurance_services',
        name: 'Insurance Services Form',
        description: 'For insurance products and coverage',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'serviceType', label: 'Service Type', type: 'select', required: true, options: ['Loan', 'Insurance', 'Investment', 'Tax Planning', 'Other'] },
          { name: 'loanAmount', label: 'Coverage Amount', type: 'select', required: true, options: ['<₹5L', '₹5L-25L', '₹25L-50L', '₹50L+', 'Not Applicable'] },
          { name: 'creditScore', label: 'Current Insurance', type: 'select', required: true, options: ['Excellent (750+)', 'Good (700-749)', 'Fair (650-699)', 'Below 650', 'Not Sure'] },
          { name: 'urgency', label: 'Urgency', type: 'select', required: true, options: ['Immediate', 'This Week', 'This Month', 'Planning Ahead'] },
          { name: 'contactPreference', label: 'Contact Preference', type: 'select', required: true, options: ['Phone', 'Email', 'WhatsApp', 'Any'] },
          { name: 'additionalInfo', label: 'Insurance Requirements', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
      {
        id: 'investment_planning',
        name: 'Investment Planning Form',
        description: 'For investment and wealth management services',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'serviceType', label: 'Service Type', type: 'select', required: true, options: ['Loan', 'Insurance', 'Investment', 'Tax Planning', 'Other'] },
          { name: 'loanAmount', label: 'Investment Amount', type: 'select', required: true, options: ['<₹5L', '₹5L-25L', '₹25L-50L', '₹50L+', 'Not Applicable'] },
          { name: 'creditScore', label: 'Risk Profile', type: 'select', required: true, options: ['Excellent (750+)', 'Good (700-749)', 'Fair (650-699)', 'Below 650', 'Not Sure'] },
          { name: 'urgency', label: 'Urgency', type: 'select', required: true, options: ['Immediate', 'This Week', 'This Month', 'Planning Ahead'] },
          { name: 'contactPreference', label: 'Contact Preference', type: 'select', required: true, options: ['Phone', 'Email', 'WhatsApp', 'Any'] },
          { name: 'additionalInfo', label: 'Investment Goals', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
    ],
  },
  legal_services: {
    id: 'legal_services',
    name: 'Legal Services',
    description: 'Lawyers, consultants, and legal advisors',
    icon: '⚖️',
    color: 'indigo',
    forms: [
      {
        id: 'corporate_law',
        name: 'Corporate Law Form',
        description: 'For business legal matters and corporate law',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'caseType', label: 'Case Type', type: 'select', required: true, options: ['Corporate Law', 'Criminal', 'Family Law', 'Property', 'IP/Trademark', 'Other'] },
          { name: 'urgency', label: 'Urgency', type: 'select', required: true, options: ['Urgent (Within 24hrs)', 'This Week', 'This Month', 'Planning'] },
          { name: 'consultationDate', label: 'Consultation Preference', type: 'select', required: true, options: ['Today', 'This Week', 'This Month', 'Flexible'] },
          { name: 'budgetRange', label: 'Budget Range', type: 'select', required: true, options: ['<₹25k', '₹25k-1L', '₹1L-5L', '₹5L+', "Don't Know"] },
          { name: 'additionalInfo', label: 'Case Details', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
      {
        id: 'criminal_law',
        name: 'Criminal Law Form',
        description: 'For criminal cases and legal defense',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'caseType', label: 'Case Type', type: 'select', required: true, options: ['Corporate Law', 'Criminal', 'Family Law', 'Property', 'IP/Trademark', 'Other'] },
          { name: 'urgency', label: 'Urgency', type: 'select', required: true, options: ['Urgent (Within 24hrs)', 'This Week', 'This Month', 'Planning'] },
          { name: 'consultationDate', label: 'Consultation Preference', type: 'select', required: true, options: ['Today', 'This Week', 'This Month', 'Flexible'] },
          { name: 'budgetRange', label: 'Budget Range', type: 'select', required: true, options: ['<₹25k', '₹25k-1L', '₹1L-5L', '₹5L+', "Don't Know"] },
          { name: 'additionalInfo', label: 'Case Details', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
      {
        id: 'general_legal',
        name: 'General Legal Consultation Form',
        description: 'For general legal advice and consultation',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'caseType', label: 'Case Type', type: 'select', required: true, options: ['Corporate Law', 'Criminal', 'Family Law', 'Property', 'IP/Trademark', 'Other'] },
          { name: 'urgency', label: 'Urgency', type: 'select', required: true, options: ['Urgent (Within 24hrs)', 'This Week', 'This Month', 'Planning'] },
          { name: 'consultationDate', label: 'Consultation Preference', type: 'select', required: true, options: ['Today', 'This Week', 'This Month', 'Flexible'] },
          { name: 'budgetRange', label: 'Budget Range', type: 'select', required: true, options: ['<₹25k', '₹25k-1L', '₹1L-5L', '₹5L+', "Don't Know"] },
          { name: 'additionalInfo', label: 'Legal Matter Details', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
    ],
  },
  coaching: {
    id: 'coaching',
    name: 'Coaching & Training',
    description: 'High-ticket coaching and professional training',
    icon: '🎯',
    color: 'orange',
    forms: [
      {
        id: 'career_coaching',
        name: 'Career Coaching Form',
        description: 'For career growth and professional development',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'goal', label: 'Goal', type: 'select', required: true, options: ['Career Growth', 'Business Growth', 'Personal Development', 'Leadership', 'Sales Training', 'Other'] },
          { name: 'timeline', label: 'Timeline', type: 'select', required: true, options: ['Immediate', '1-2 Months', '2-3 Months', '3+ Months'] },
          { name: 'preferredMode', label: 'Preferred Mode', type: 'select', required: true, options: ['Online', 'In-Person', 'Hybrid', 'Flexible'] },
          { name: 'budgetRange', label: 'Budget Range', type: 'select', required: true, options: ['<₹25k', '₹25k-1L', '₹1L-2L', '₹2L+', "Don't Know"] },
          { name: 'additionalInfo', label: 'Coaching Goals', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
      {
        id: 'business_coaching',
        name: 'Business Coaching Form',
        description: 'For business growth and entrepreneurship coaching',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'goal', label: 'Goal', type: 'select', required: true, options: ['Career Growth', 'Business Growth', 'Personal Development', 'Leadership', 'Sales Training', 'Other'] },
          { name: 'timeline', label: 'Timeline', type: 'select', required: true, options: ['Immediate', '1-2 Months', '2-3 Months', '3+ Months'] },
          { name: 'preferredMode', label: 'Preferred Mode', type: 'select', required: true, options: ['Online', 'In-Person', 'Hybrid', 'Flexible'] },
          { name: 'budgetRange', label: 'Budget Range', type: 'select', required: true, options: ['<₹25k', '₹25k-1L', '₹1L-2L', '₹2L+', "Don't Know"] },
          { name: 'additionalInfo', label: 'Business Challenges', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
      {
        id: 'leadership_training',
        name: 'Leadership Training Form',
        description: 'For leadership development and executive coaching',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'goal', label: 'Goal', type: 'select', required: true, options: ['Career Growth', 'Business Growth', 'Personal Development', 'Leadership', 'Sales Training', 'Other'] },
          { name: 'timeline', label: 'Timeline', type: 'select', required: true, options: ['Immediate', '1-2 Months', '2-3 Months', '3+ Months'] },
          { name: 'preferredMode', label: 'Preferred Mode', type: 'select', required: true, options: ['Online', 'In-Person', 'Hybrid', 'Flexible'] },
          { name: 'budgetRange', label: 'Budget Range', type: 'select', required: true, options: ['<₹25k', '₹25k-1L', '₹1L-2L', '₹2L+', "Don't Know"] },
          { name: 'additionalInfo', label: 'Training Objectives', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
    ],
  },
  healthcare: {
    id: 'healthcare',
    name: 'Healthcare Providers',
    description: 'Clinics, diagnostics, and healthcare services',
    icon: '🏥',
    color: 'red',
    forms: [
      {
        id: 'consultation',
        name: 'Consultation Form',
        description: 'For medical consultations and appointments',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'serviceType', label: 'Service Type', type: 'select', required: true, options: ['Consultation', 'Diagnostics', 'Treatment', 'Health Checkup', 'Second Opinion', 'Other'] },
          { name: 'insuranceVerified', label: 'Insurance Verified', type: 'select', required: true, options: ['Yes', 'No', 'Not Sure'] },
          { name: 'urgency', label: 'Urgency', type: 'select', required: true, options: ['Emergency', 'Urgent (This Week)', 'This Month', 'Routine'] },
          { name: 'preferredDate', label: 'Preferred Date', type: 'select', required: true, options: ['Today', 'This Week', 'This Month', 'Flexible'] },
          { name: 'additionalInfo', label: 'Medical Concerns', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
      {
        id: 'diagnostics',
        name: 'Diagnostics Form',
        description: 'For diagnostic tests and health screenings',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'serviceType', label: 'Service Type', type: 'select', required: true, options: ['Consultation', 'Diagnostics', 'Treatment', 'Health Checkup', 'Second Opinion', 'Other'] },
          { name: 'insuranceVerified', label: 'Insurance Verified', type: 'select', required: true, options: ['Yes', 'No', 'Not Sure'] },
          { name: 'urgency', label: 'Urgency', type: 'select', required: true, options: ['Emergency', 'Urgent (This Week)', 'This Month', 'Routine'] },
          { name: 'preferredDate', label: 'Preferred Date', type: 'select', required: true, options: ['Today', 'This Week', 'This Month', 'Flexible'] },
          { name: 'additionalInfo', label: 'Test Requirements', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
      {
        id: 'health_checkup',
        name: 'Health Checkup Form',
        description: 'For routine health checkups and wellness',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'serviceType', label: 'Service Type', type: 'select', required: true, options: ['Consultation', 'Diagnostics', 'Treatment', 'Health Checkup', 'Second Opinion', 'Other'] },
          { name: 'insuranceVerified', label: 'Insurance Verified', type: 'select', required: true, options: ['Yes', 'No', 'Not Sure'] },
          { name: 'urgency', label: 'Urgency', type: 'select', required: true, options: ['Emergency', 'Urgent (This Week)', 'This Month', 'Routine'] },
          { name: 'preferredDate', label: 'Preferred Date', type: 'select', required: true, options: ['Today', 'This Week', 'This Month', 'Flexible'] },
          { name: 'additionalInfo', label: 'Health Goals', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
    ],
  },
  ecommerce: {
    id: 'ecommerce',
    name: 'E-commerce Sellers (B2B)',
    description: 'B2B e-commerce and marketplace sellers',
    icon: '🛒',
    color: 'teal',
    forms: [
      {
        id: 'b2b_seller',
        name: 'B2B Seller Form',
        description: 'For B2B e-commerce sellers and distributors',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'productInterest', label: 'Product Interest', type: 'select', required: true, options: ['Inventory Management', 'Payment Gateway', 'Shipping Solutions', 'Marketing Tools', 'Full Platform', 'Other'] },
          { name: 'orderVolume', label: 'Order Volume', type: 'select', required: true, options: ['<100/month', '100-500/month', '500-2000/month', '2000+/month'] },
          { name: 'timeline', label: 'Timeline', type: 'select', required: true, options: ['Immediate', '1-2 Months', '2-3 Months', '3+ Months'] },
          { name: 'budgetRange', label: 'Budget Range', type: 'select', required: true, options: ['<₹50k', '₹50k-2L', '₹2L-5L', '₹5L+', "Don't Know"] },
          { name: 'additionalInfo', label: 'Business Requirements', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
      {
        id: 'marketplace_seller',
        name: 'Marketplace Seller Form',
        description: 'For marketplace sellers and online retailers',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'productInterest', label: 'Product Interest', type: 'select', required: true, options: ['Inventory Management', 'Payment Gateway', 'Shipping Solutions', 'Marketing Tools', 'Full Platform', 'Other'] },
          { name: 'orderVolume', label: 'Order Volume', type: 'select', required: true, options: ['<100/month', '100-500/month', '500-2000/month', '2000+/month'] },
          { name: 'timeline', label: 'Timeline', type: 'select', required: true, options: ['Immediate', '1-2 Months', '2-3 Months', '3+ Months'] },
          { name: 'budgetRange', label: 'Budget Range', type: 'select', required: true, options: ['<₹50k', '₹50k-2L', '₹2L-5L', '₹5L+', "Don't Know"] },
          { name: 'additionalInfo', label: 'Marketplace Needs', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
      {
        id: 'platform_integration',
        name: 'Platform Integration Form',
        description: 'For e-commerce platform integrations and solutions',
        fields: [
          { name: 'name', label: 'Full Name', type: 'text', required: true },
          { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+91 9876543210' },
          { name: 'email', label: 'Email', type: 'email', required: true },
          { name: 'productInterest', label: 'Product Interest', type: 'select', required: true, options: ['Inventory Management', 'Payment Gateway', 'Shipping Solutions', 'Marketing Tools', 'Full Platform', 'Other'] },
          { name: 'orderVolume', label: 'Order Volume', type: 'select', required: true, options: ['<100/month', '100-500/month', '500-2000/month', '2000+/month'] },
          { name: 'timeline', label: 'Timeline', type: 'select', required: true, options: ['Immediate', '1-2 Months', '2-3 Months', '3+ Months'] },
          { name: 'budgetRange', label: 'Budget Range', type: 'select', required: true, options: ['<₹50k', '₹50k-2L', '₹2L-5L', '₹5L+', "Don't Know"] },
          { name: 'additionalInfo', label: 'Integration Requirements', type: 'textarea', required: true, validation: { min: 10, max: 500 } },
        ],
      },
    ],
  },
}

