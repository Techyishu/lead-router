'use client'

import { useState } from 'react'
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
import { type FormField, type FormVariant } from '@/lib/industry-forms'
import { z } from 'zod'

interface IndustryFormProps {
  workspaceId: string
  industry: string
  formVariant: FormVariant
  onSuccess?: () => void
}

export const IndustryForm = ({ workspaceId, industry, formVariant, onSuccess }: IndustryFormProps) => {
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleInputChange = (fieldName: string, value: string) => {
    setFormData((prev) => ({ ...prev, [fieldName]: value }))
    if (errors[fieldName]) {
      setErrors((prev) => ({ ...prev, [fieldName]: '' }))
    }
  }

  const validatePhone = (phone: string): boolean => {
    const cleaned = phone.replace(/\s+/g, '')
    return /^(\+91|91|0)?[6-9][0-9]{9}$/.test(cleaned)
  }

  const formatPhone = (phone: string): string => {
    const cleaned = phone.replace(/\D/g, '')
    if (cleaned.startsWith('91') && cleaned.length === 12) {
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

  const handlePhoneBlur = (fieldName: string) => {
    if (formData[fieldName]) {
      const formatted = formatPhone(formData[fieldName])
      setFormData((prev) => ({ ...prev, [fieldName]: formatted }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    // Validate phone if present
    if (formData.phone && !validatePhone(formData.phone)) {
      setErrors((prev) => ({
        ...prev,
        phone: 'Please enter a valid Indian phone number (+91XXXXXXXXXX)',
      }))
      return
    }

    // Format phone before submission
    if (formData.phone) {
      formData.phone = formatPhone(formData.phone)
    }

    // Basic validation
    const missingFields: string[] = []
    formVariant.fields.forEach((field) => {
      if (field.required && !formData[field.name]) {
        missingFields.push(field.label)
      }
      if (field.type === 'textarea' && formData[field.name]) {
        const length = formData[field.name].length
        if (field.validation?.min && length < field.validation.min) {
          setErrors((prev) => ({
            ...prev,
            [field.name]: `Please provide at least ${field.validation.min} characters`,
          }))
        }
        if (field.validation?.max && length > field.validation.max) {
          setErrors((prev) => ({
            ...prev,
            [field.name]: `Maximum ${field.validation.max} characters allowed`,
          }))
        }
      }
    })

    if (missingFields.length > 0 || Object.keys(errors).length > 0) {
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`/api/ai-lead-form/${workspaceId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          industry,
          formVariant: formVariant.id,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to submit form')
      }

      setSubmitted(true)
      if (onSuccess) {
        onSuccess()
      }

      setTimeout(() => {
        setFormData({})
        setSubmitted(false)
      }, 3000)
    } catch (error) {
      console.error('Form submission error:', error)
      setErrors({
        submit: error instanceof Error ? error.message : 'Failed to submit form. Please try again.',
      })
    } finally {
      setLoading(false)
    }
  }

  const getFieldValue = (fieldName: string): string => {
    return formData[fieldName] || ''
  }

  const getCharacterCount = (fieldName: string): number => {
    return formData[fieldName]?.length || 0
  }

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
          <div>
            <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
              {formVariant.name}
            </CardTitle>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {formVariant.description}
            </p>
          </div>
          <Badge variant="outline" className="flex items-center gap-1">
            <Sparkles className="h-3 w-3" />
            <span className="text-xs">Powered by AI LeadFlow</span>
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {formVariant.fields.map((field) => (
            <div key={field.name} className="space-y-2">
              <Label htmlFor={field.name} className="text-sm font-semibold">
                {field.label} {field.required && <span className="text-red-500">*</span>}
              </Label>
              
              {field.type === 'text' || field.type === 'email' || field.type === 'tel' ? (
                <Input
                  id={field.name}
                  type={field.type}
                  value={getFieldValue(field.name)}
                  onChange={(e) => handleInputChange(field.name, e.target.value)}
                  onBlur={() => {
                    if (field.type === 'tel') {
                      handlePhoneBlur(field.name)
                    }
                  }}
                  placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                  className={errors[field.name] ? 'border-red-500' : ''}
                  required={field.required}
                />
              ) : field.type === 'select' ? (
                <Select
                  value={getFieldValue(field.name)}
                  onValueChange={(value) => handleInputChange(field.name, value)}
                >
                  <SelectTrigger
                    id={field.name}
                    className={errors[field.name] ? 'border-red-500' : ''}
                  >
                    <SelectValue placeholder={`Select ${field.label.toLowerCase()}`} />
                  </SelectTrigger>
                  <SelectContent>
                    {field.options?.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : field.type === 'textarea' ? (
                <>
                  <Textarea
                    id={field.name}
                    value={getFieldValue(field.name)}
                    onChange={(e) => handleInputChange(field.name, e.target.value)}
                    placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                    rows={4}
                    className={errors[field.name] ? 'border-red-500' : ''}
                    maxLength={field.validation?.max}
                    required={field.required}
                  />
                  {field.validation?.max && (
                    <div className="flex justify-end">
                      <p
                        className={`text-xs ${
                          getCharacterCount(field.name) >= (field.validation.max || 0)
                            ? 'text-red-500'
                            : 'text-gray-500 dark:text-gray-400'
                        }`}
                      >
                        {getCharacterCount(field.name)}/{field.validation.max}
                      </p>
                    </div>
                  )}
                </>
              ) : null}

              {errors[field.name] && (
                <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors[field.name]}
                </p>
              )}
            </div>
          ))}

          {errors.submit && (
            <div className="rounded-lg bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-900 p-3 flex items-center gap-2 text-sm text-red-800 dark:text-red-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errors.submit}</span>
            </div>
          )}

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

