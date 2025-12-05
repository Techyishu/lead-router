"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface ChartCardProps {
  title: string
  description?: string
  children: React.ReactNode
  className?: string
  action?: React.ReactNode
}

export const ChartCard = ({
  title,
  description,
  children,
  className,
  action,
}: ChartCardProps) => {
  return (
    <Card
      className={cn(
        "border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:shadow-md transition-shadow",
        className
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base font-semibold text-gray-900 dark:text-white">
              {title}
            </CardTitle>
            {description && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {description}
              </p>
            )}
          </div>
          {action}
        </div>
      </CardHeader>
      <CardContent className="p-6 pt-0">{children}</CardContent>
    </Card>
  )
}

