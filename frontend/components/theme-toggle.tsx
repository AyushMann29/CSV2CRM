"use client"

import { useTheme } from "next-themes"
import { useSyncExternalStore } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Sun, Moon, Monitor } from "lucide-react"

const themes = ["light", "dark", "system"] as const

const emptySubscribe = () => () => {}

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false)

  if (!mounted) {
    return <Button variant="ghost" size="icon" aria-label="Toggle theme" className="invisible" />
  }

  const currentIndex = themes.indexOf((theme ?? "system") as typeof themes[number])
  const nextTheme = themes[(currentIndex + 1) % themes.length]

  const iconMap = { light: Sun, dark: Moon, system: Monitor }
  const Icon = iconMap[nextTheme as keyof typeof iconMap]

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Toggle theme"
      onClick={() => setTheme(nextTheme)}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme ?? "system"}
          initial={{ opacity: 0, rotate: -90, scale: 0.75 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 90, scale: 0.75 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
          className="inline-flex"
        >
          <Icon className="size-4" />
        </motion.span>
      </AnimatePresence>
    </Button>
  )
}
