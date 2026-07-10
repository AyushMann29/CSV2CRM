"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Brain } from "lucide-react"
import { Progress } from "@/components/ui/progress"

interface ProgressIndicatorProps {
  isComplete: boolean
}

export function ProgressIndicator({ isComplete }: ProgressIndicatorProps) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (isComplete) return

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev
        const increment = Math.max(0.3, (90 - prev) * 0.02)
        return Math.min(90, prev + increment)
      })
    }, 100)

    return () => clearInterval(interval)
  }, [isComplete])

  const displayProgress = isComplete ? 100 : progress

  const messages = [
    "Analyzing column structure...",
    "Mapping fields to CRM schema...",
    "Extracting lead information...",
    "Validating email and phone data...",
    "Finalizing records...",
  ]

  const [messageIndex, setMessageIndex] = useState(0)

  useEffect(() => {
    if (isComplete) return
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length)
    }, 2500)
    return () => clearInterval(interval)
  }, [isComplete, messages.length])

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.3 }}
        className="rounded-xl border border-border bg-card p-6 shadow-lg sm:p-8"
      >
        <div className="flex flex-col items-center gap-6">
          <motion.div
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <Brain className="h-10 w-10 text-primary" />
          </motion.div>

          <div className="text-center">
            <h3 className="text-lg font-semibold text-foreground">
              {isComplete ? "Complete!" : "Processing with AI..."}
            </h3>
            <motion.p
              key={messageIndex}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="mt-1 text-sm text-muted-foreground"
            >
              {isComplete ? "Your CRM records are ready" : messages[messageIndex]}
            </motion.p>
          </div>

          <div className="w-full space-y-2">
            <Progress value={displayProgress} />
            <p className="text-right text-xs tabular-nums text-muted-foreground">
              {Math.round(displayProgress)}%
            </p>
          </div>

          {!isComplete && (
            <p className="text-xs text-muted-foreground">
              This may take a moment
            </p>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
