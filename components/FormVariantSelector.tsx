'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { type FormVariant } from '@/lib/industry-forms'
import { Check, Sparkles } from 'lucide-react'

interface FormVariantSelectorProps {
  variants: FormVariant[]
  selectedVariant: string | null
  onSelect: (variantId: string) => void
}

export const FormVariantSelector = ({ variants, selectedVariant, onSelect }: FormVariantSelectorProps) => {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Choose Form Variant
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Select the form that best matches your lead qualification needs
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {variants.map((variant) => {
          const isSelected = selectedVariant === variant.id

          return (
            <Card
              key={variant.id}
              className={`cursor-pointer transition-all hover:shadow-md ${
                isSelected
                  ? 'border-blue-500 dark:border-blue-400 border-2 bg-blue-50 dark:bg-blue-950 ring-2 ring-blue-200 dark:ring-blue-800'
                  : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'
              }`}
              onClick={() => onSelect(variant.id)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      <CardTitle className="text-base font-semibold text-gray-900 dark:text-white">
                        {variant.name}
                      </CardTitle>
                    </div>
                    <CardDescription className="text-xs">
                      {variant.description}
                    </CardDescription>
                  </div>
                  {isSelected && (
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white shrink-0">
                      <Check className="h-4 w-4" />
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <Badge variant="outline" className="text-xs">
                  {variant.fields.length} fields
                </Badge>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

