'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { industryConfigs, type IndustryType } from '@/lib/industry-forms'
import { Check } from 'lucide-react'

interface IndustrySelectorProps {
  selectedIndustry: IndustryType | null
  onSelect: (industry: IndustryType) => void
}

const colorClasses: Record<string, string> = {
  blue: 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950',
  purple: 'border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950',
  green: 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950',
  indigo: 'border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950',
  orange: 'border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-950',
  red: 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950',
  teal: 'border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950',
}

const defaultColorClass = 'border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950'

/**
 * Safely gets color class with runtime validation and fallback
 */
const getColorClass = (color: string): string => {
  if (color && color in colorClasses) {
    return colorClasses[color]
  }
  // Fallback to default if color is invalid or missing
  return defaultColorClass
}

export const IndustrySelector = ({ selectedIndustry, onSelect }: IndustrySelectorProps) => {
  const industries = Object.values(industryConfigs)

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Select Your Industry
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Choose your business type to see industry-specific lead qualification forms
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {industries.map((industry) => {
          const isSelected = selectedIndustry === industry.id

          const handleKeyDown = (e: React.KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onSelect(industry.id)
            }
          }

          return (
            <Card
              key={industry.id}
              role="button"
              tabIndex={0}
              aria-selected={isSelected}
              aria-label={`Select ${industry.name} industry`}
              className={`cursor-pointer transition-all hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                isSelected
                  ? `${getColorClass(industry.color)} border-2 ring-2 ring-offset-2`
                  : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'
              }`}
              onClick={() => onSelect(industry.id)}
              onKeyDown={handleKeyDown}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-3xl">{industry.icon}</div>
                    <div>
                      <CardTitle className="text-base font-semibold text-gray-900 dark:text-white">
                        {industry.name}
                      </CardTitle>
                      <CardDescription className="text-xs mt-1">
                        {industry.description}
                      </CardDescription>
                    </div>
                  </div>
                  {isSelected && (
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white">
                      <Check className="h-4 w-4" />
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <Badge variant="outline" className="text-xs">
                  {industry.forms.length} form variants
                </Badge>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

