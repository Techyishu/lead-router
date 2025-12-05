"use client"

import { useEffect } from "react"

export const DarkModeProvider = ({ children }: { children: React.ReactNode }) => {
  useEffect(() => {
    // Initialize dark mode from localStorage or system preference
    const initializeTheme = () => {
      const theme = localStorage.getItem("theme")
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches

      if (theme === "dark" || (!theme && prefersDark)) {
        document.documentElement.classList.add("dark")
      } else {
        document.documentElement.classList.remove("dark")
      }
    }

    initializeTheme()

    // Listen for storage changes (when dark mode is toggled in another tab/component)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "theme") {
        initializeTheme()
      }
    }

    // Listen for custom theme change events
    const handleThemeChange = () => {
      initializeTheme()
    }

    window.addEventListener("storage", handleStorageChange)
    window.addEventListener("themechange", handleThemeChange)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
      window.removeEventListener("themechange", handleThemeChange)
    }
  }, [])

  // Always render children immediately to prevent hydration mismatch
  // Theme logic runs in effect without blocking initial render
  return <>{children}</>
}

