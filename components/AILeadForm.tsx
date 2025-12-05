'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react'
import { aiLeadFormSchema, type AILeadFormInput } from '@/lib/schemas'

interface AILeadFormProps {
  workspaceId: string
  onSuccess?: () => void
}

export const AILeadForm = ({ workspaceId, onSuccess }: AILeadFormProps) => {
  const [formData, setFormData] = useState<Partial<AILeadFormInput>>({
    name: '',
    phone: '',
    email: '',
    serviceInterested: undefined,
    budgetRange: undefined,
    timeline: undefined,
    decisionMaker: undefined,
    freeText: '',
    preferredPaymentMethod: '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [showPaymentMethod, setShowPaymentMethod] = useState(false)

  // Reset form after submission with cleanup to prevent state updates on unmounted component
  useEffect(() => {
    if (!submitted) return

    const timeoutId = setTimeout(() => {
      setFormData({
        name: '',
        phone: '',
        email: '',
        serviceInterested: undefined,
        budgetRange: undefined,
        timeline: undefined,
        decisionMaker: undefined,
        freeText: '',
        preferredPaymentMethod: '',
      })
      setSubmitted(false)
      setShowPaymentMethod(false)
    }, 3000)

    return () => {
      clearTimeout(timeoutId)
    }
  }, [submitted])

  const handleInputChange = (field: keyof AILeadFormInput, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }))
    }

    // Show payment method field for high budget
    if (field === 'budgetRange') {
      setShowPaymentMethod(value === '₹20-50k' || value === '₹50k+')
    }
  }

  const validatePhone = (phone: string): boolean => {
    // Accept +91XXXXXXXXXX or 91XXXXXXXXXX or 0XXXXXXXXXX
    const cleaned = phone.replace(/\s+/g, '')
    return /^(\+91|91|0)?[6-9][0-9]{9}$/.test(cleaned)
  }

  const formatPhone = (phone: string): string => {
    const cleaned = phone.replace(/\D/g, '')
    if (cleaned.startsWith('91') && cleaned.length === 11) {
      return `+91${cleaned.substring(2)}`
    }
    if (cleaned.startsWith('0') && cleaned.length === 11) {
      return `+91${cleaned.substring(1)}`
    }
    if (cleaned.length === 10) {
      return `+91${cleaned}`
    }
    return phone
  }

  const handlePhoneBlur = () => {
    if (formData.phone) {
      const formatted = formatPhone(formData.phone)
      setFormData((prev) => ({ ...prev, phone: formatted }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    // Validate phone format
    if (formData.phone && !validatePhone(formData.phone)) {
      setErrors((prev) => ({
        ...prev,
        phone: 'Please enter a valid Indian phone number (+91XXXXXXXXXX)',
      }))
      return
    }

    // Format phone before submission
    const formattedData = {
      ...formData,
      phone: formData.phone ? formatPhone(formData.phone) : '',
    }

    // Validate with Zod
    const validationResult = aiLeadFormSchema.safeParse(formattedData)

    if (!validationResult.success) {
      const fieldErrors: Record<string, string> = {}
      validationResult.error.issues.forEach((issue) => {
        const path = issue.path[0] as string
        fieldErrors[path] = issue.message
      })
      setErrors(fieldErrors)
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`/api/ai-lead-form/${workspaceId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(validationResult.data),
      })

      if (!response.ok) {
        let errorMessage = 'Failed to submit form'
        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorMessage
        } catch {
          // Response is not JSON, use default message
          errorMessage = `${errorMessage} (${response.status} ${response.statusText})`
        }
        throw new Error(errorMessage)
      }

      setSubmitted(true)
      if (onSuccess) {
        onSuccess()
      }
    } catch (error) {
      console.error('Form submission error:', error)
      setErrors({
        submit: error instanceof Error ? error.message : 'Failed to submit form. Please try again.',
      })
    } finally {
      setLoading(false)
    }
  }

  const freeTextLength = formData.freeText?.length || 0

  if (submitted) {
    return (
      <Card className="w-full max-w-2xl mx-auto border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-green-400 mb-4" />
            <h3 className="text-xl font-semibold text-green-900 dark:text-green-100 mb-2">
              Thank You!
            </h3>
            <p className="text-sm text-green-800 dark:text-green-200">
              We've received your information and will get back to you shortly.
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-2xl mx-auto border-gray-200 dark:border-gray-800">
      <CardHeader className="border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between">
          <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
            Get Started Today
          </CardTitle>
          <Badge variant="outline" className="flex items-center gap-1">
            <Sparkles className="h-3 w-3" />
            <span className="text-xs">Powered by AI LeadFlow</span>
          </Badge>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
          Tell us about your needs and we'll match you with the perfect solution
        </p>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-semibold">
              Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              type="text"
              value={formData.name || ''}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="Enter your full name"
              className={errors.name ? 'border-red-500' : ''}
              required
            />
            {errors.name && (
              <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errors.name}
              </p>
            )}
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <Label htmlFor="phone" className="text-sm font-semibold">
              Phone <span className="text-red-500">*</span>
            </Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone || ''}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              onBlur={handlePhoneBlur}
              placeholder="+91 9876543210"
              className={errors.phone ? 'border-red-500' : ''}
              required
            />
            {errors.phone && (
              <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errors.phone}
              </p>
            )}
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Format: +91 followed by 10 digits
            </p>
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-semibold">
              Email <span className="text-red-500">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              value={formData.email || ''}
              onChange={(e) => handleInputChange('email', e.target.value)}
              placeholder="your.email@example.com"
              className={errors.email ? 'border-red-500' : ''}
              required
            />
            {errors.email && (
              <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errors.email}
              </p>
            )}
          </div>

          {/* Service Interested */}
          <div className="space-y-2">
            <Label htmlFor="serviceInterested" className="text-sm font-semibold">
              Service Interested <span className="text-red-500">*</span>
            </Label>
            <Select
              value={formData.serviceInterested || ''}
              onValueChange={(value) => handleInputChange('serviceInterested', value)}
            >
              <SelectTrigger
                id="serviceInterested"
                className={errors.serviceInterested ? 'border-red-500' : ''}
              >
                <SelectValue placeholder="Select a service" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Clinic Booking">Clinic Booking</SelectItem>
                <SelectItem value="Salon Appt">Salon Appt</SelectItem>
                <SelectItem value="Coaching">Coaching</SelectItem>
                <SelectItem value="Real Estate">Real Estate</SelectItem>
                <SelectItem value="Custom">Custom</SelectItem>
              </SelectContent>
            </Select>
            {errors.serviceInterested && (
              <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errors.serviceInterested}
              </p>
            )}
          </div>

          {/* Budget Range */}
          <div className="space-y-2">
            <Label htmlFor="budgetRange" className="text-sm font-semibold">
              Budget Range <span className="text-red-500">*</span>
            </Label>
            <Select
              value={formData.budgetRange || ''}
              onValueChange={(value) => handleInputChange('budgetRange', value)}
            >
              <SelectTrigger
                id="budgetRange"
                className={errors.budgetRange ? 'border-red-500' : ''}
              >
                <SelectValue placeholder="Select your budget range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="<₹5k">Less than ₹5,000</SelectItem>
                <SelectItem value="₹5-20k">₹5,000 - ₹20,000</SelectItem>
                <SelectItem value="₹20-50k">₹20,000 - ₹50,000</SelectItem>
                <SelectItem value="₹50k+">₹50,000+</SelectItem>
                <SelectItem value="Don't Know">Don't Know</SelectItem>
              </SelectContent>
            </Select>
            {errors.budgetRange && (
              <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errors.budgetRange}
              </p>
            )}
          </div>

          {/* Timeline */}
          <div className="space-y-2">
            <Label htmlFor="timeline" className="text-sm font-semibold">
              Timeline <span className="text-red-500">*</span>
            </Label>
            <Select
              value={formData.timeline || ''}
              onValueChange={(value) => handleInputChange('timeline', value)}
            >
              <SelectTrigger
                id="timeline"
                className={errors.timeline ? 'border-red-500' : ''}
              >
                <SelectValue placeholder="When do you need this?" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Today">Today</SelectItem>
                <SelectItem value="This Week">This Week</SelectItem>
                <SelectItem value="This Month">This Month</SelectItem>
                <SelectItem value="3+ Months">3+ Months</SelectItem>
              </SelectContent>
            </Select>
            {errors.timeline && (
              <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errors.timeline}
              </p>
            )}
          </div>

          {/* Decision Maker */}
          <div className="space-y-2">
            <Label htmlFor="decisionMaker" className="text-sm font-semibold">
              Decision Maker <span className="text-red-500">*</span>
            </Label>
            <Select
              value={formData.decisionMaker || ''}
              onValueChange={(value) => handleInputChange('decisionMaker', value)}
            >
              <SelectTrigger
                id="decisionMaker"
                className={errors.decisionMaker ? 'border-red-500' : ''}
              >
                <SelectValue placeholder="Who makes the decision?" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Yes">Yes, I'm the decision maker</SelectItem>
                <SelectItem value="No">No, someone else decides</SelectItem>
                <SelectItem value="Myself + Spouse">Myself + Spouse</SelectItem>
              </SelectContent>
            </Select>
            {errors.decisionMaker && (
              <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errors.decisionMaker}
              </p>
            )}
          </div>

          {/* Preferred Payment Method (conditional) */}
          {showPaymentMethod && (
            <div className="space-y-2">
              <Label htmlFor="preferredPaymentMethod" className="text-sm font-semibold">
                Preferred Payment Method
              </Label>
              <Input
                id="preferredPaymentMethod"
                type="text"
                value={formData.preferredPaymentMethod || ''}
                onChange={(e) => handleInputChange('preferredPaymentMethod', e.target.value)}
                placeholder="UPI, Credit Card, Bank Transfer, etc."
              />
            </div>
          )}

          {/* Free Text */}
          <div className="space-y-2">
            <Label htmlFor="freeText" className="text-sm font-semibold">
              Tell us more about your needs <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="freeText"
              value={formData.freeText || ''}
              onChange={(e) => handleInputChange('freeText', e.target.value)}
              placeholder="Please describe what you're looking for in detail..."
              rows={4}
              className={errors.freeText ? 'border-red-500' : ''}
              maxLength={500}
              required
            />
            <div className="flex items-center justify-between">
              <div>
                {errors.freeText && (
                  <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.freeText}
                  </p>
                )}
              </div>
              <p
                className={`text-xs ${
                  freeTextLength < 10
                    ? 'text-gray-500 dark:text-gray-400'
                    : freeTextLength >= 500
                      ? 'text-red-500'
                      : 'text-green-600 dark:text-green-400'
                }`}
              >
                {freeTextLength}/500
              </p>
            </div>
          </div>

          {/* Submit Error */}
          {errors.submit && (
            <div className="rounded-lg bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-900 p-3 flex items-center gap-2 text-sm text-red-800 dark:text-red-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errors.submit}</span>
            </div>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              'Submit & Get Matched'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

