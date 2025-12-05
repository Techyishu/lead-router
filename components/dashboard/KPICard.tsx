"use client"

import { Card, CardContent } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import { cn } from "@/lib/utils"

interface KPICardProps {
  title: string
  value: string | number
  change?: {
    value: number
    label: string
  }
  subtitle?: string
  icon?: React.ReactNode
  className?: string
  onClick?: () => void
}

export const KPICard = ({
  title,
  value,
  change,
  subtitle,
  icon,
  className,
  onClick,
}: KPICardProps) => {
  const isPositive = change && change.value > 0
  const isZero = change && change.value === 0

  return (
    <Card
      className={cn(
        "border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:shadow-md transition-shadow",
        onClick && "cursor-pointer",
        onClick && "hover:scale-[1.02] transition-transform duration-200",
        className
      )}
      onClick={onClick}
      {...(onClick && {
        role: "button",
        tabIndex: 0,
        onKeyDown: (e: React.KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onClick()
          }
        }
      })}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
              {title}
            </p>
            <p className="text-3xl font-semibold text-gray-900 dark:text-white">
              {value}
            </p>
            {subtitle && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {subtitle}
              </p>
            )}
            {change && (
              <div className="flex items-center gap-1 mt-2">
                {isZero ? (
                  <Minus className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                ) : isPositive ? (
                  <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />
                )}
                <span
                  className={cn(
                    "text-sm font-medium",
                    isZero
                      ? "text-gray-600 dark:text-gray-400"
                      : isPositive
                      ? "text-green-600 dark:text-green-400"
                      : "text-red-600 dark:text-red-400"
                  )}
                >
                  {Math.abs(change.value)}%
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {change.label}
                </span>
              </div>
            )}
          </div>
          {icon && (
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
              {icon}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

