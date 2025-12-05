"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { LayoutDashboard, Users, Plug, Settings, Mail, Menu, Workflow } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { createClient } from "@/lib/supabase-client"

const navItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Leads Pipeline",
    href: "/dashboard/leads",
    icon: Workflow,
  },
  {
    title: "Salespeople",
    href: "/dashboard/salespeople",
    icon: Users,
  },
  {
    title: "Integrations",
    href: "/dashboard/integrations",
    icon: Plug,
  },
  {
    title: "Email Templates",
    href: "/dashboard/email-templates",
    icon: Mail,
  },
  {
    title: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
  },
]

interface SidebarProps {
  isMobile?: boolean
  onClose?: () => void
}

export const Sidebar = ({ isMobile = false, onClose }: SidebarProps) => {
  const pathname = usePathname()
  const [isOwner, setIsOwner] = useState<boolean | null>(null)

  useEffect(() => {
    const checkOwner = async () => {
      try {
        const supabase = createClient()
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) {
          setIsOwner(false)
          return
        }

        if ((user.user_metadata as any)?.role === "salesperson") {
          setIsOwner(false)
          return
        }

        setIsOwner(true)
      } catch (err) {
        console.error("Failed to check workspace owner status", err)
        setIsOwner(false)
      }
    }

    void checkOwner()
  }, [])

  const visibleNavItems =
    isOwner !== true
      ? navItems.filter((item) => item.href === "/dashboard" || item.href === "/dashboard/leads")
      : navItems

  return (
    <div className="flex h-full flex-col bg-white border-r border-gray-200 dark:bg-gray-900 dark:border-gray-800">
      {/* Logo */}
      <div className="flex h-16 items-center px-6 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-500">
            <LayoutDashboard className="h-5 w-5 text-white" />
        </div>
          <span className="text-lg font-semibold text-gray-900 dark:text-white">
          LeadFlow
        </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-4">
        {visibleNavItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={isMobile ? onClose : undefined}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400"
                  : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              )}
            >
              <Icon className="h-5 w-5" />
              {item.title}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
