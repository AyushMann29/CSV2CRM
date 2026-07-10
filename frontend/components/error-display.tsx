"use client"

import { motion } from "framer-motion"
import { AlertCircle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ErrorDisplayProps {
  message: string
  onRetry: () => void
  onDismiss: () => void
}

export function ErrorDisplay({ message, onRetry, onDismiss }: ErrorDisplayProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className="rounded-lg border border-destructive/30 bg-destructive/10 p-6 text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
      >
        <AlertCircle className="mx-auto h-10 w-10 text-destructive" />
      </motion.div>
      <h3 className="mt-3 text-lg font-semibold text-foreground">Import Failed</h3>
      <p className="mt-2 text-sm text-muted-foreground">{message}</p>
      <div className="mt-4 flex justify-center gap-3">
        <Button variant="outline" onClick={onDismiss}>
          Go Back
        </Button>
        <Button onClick={onRetry}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Retry
        </Button>
      </div>
    </motion.div>
  )
}
