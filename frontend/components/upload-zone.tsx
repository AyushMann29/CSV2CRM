"use client"

import { useCallback, useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Upload as UploadIcon, FileText, X, Loader2 } from "lucide-react"
import Papa from "papaparse"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface UploadZoneProps {
  onFileParsed: (data: Record<string, string>[], rawText: string) => void
}

export function UploadZone({ onFileParsed }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [shakeKey, setShakeKey] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const triggerError = useCallback((message: string) => {
    setError(message)
    setShakeKey((k) => k + 1)
  }, [])

  const processFile = useCallback(
    (file: File) => {
      setError(null)

      if (!file.name.toLowerCase().endsWith(".csv")) {
        triggerError("Please upload a CSV file.")
        return
      }

      setIsLoading(true)
      setFileName(file.name)

      const reader = new FileReader()

      reader.onload = (e) => {
        const text = e.target?.result as string

        Papa.parse(text, {
          header: true,
          skipEmptyLines: true,
          complete(results) {
            setIsLoading(false)

            if (results.errors.length > 0) {
              triggerError("Failed to parse CSV: " + results.errors[0].message)
              setFileName(null)
              return
            }

            const data = results.data as Record<string, string>[]
            if (data.length === 0) {
              triggerError("CSV file is empty or has no data rows.")
              setFileName(null)
              return
            }

            onFileParsed(data, text)
          },
          error(err: Error) {
            setIsLoading(false)
            triggerError("Parse error: " + err.message)
            setFileName(null)
          },
        })
      }

      reader.onerror = () => {
        setIsLoading(false)
        triggerError("Failed to read file.")
        setFileName(null)
      }

      reader.readAsText(file)
    },
    [onFileParsed, triggerError]
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)

      const file = e.dataTransfer.files[0]
      if (file) processFile(file)
    },
    [processFile]
  )

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) processFile(file)
      e.target.value = ""
    },
    [processFile]
  )

  const handleReset = useCallback(() => {
    setFileName(null)
    setError(null)
    setIsLoading(false)
  }, [])

  return (
    <Card className="w-full border-border/50 shadow-lg dark:shadow-xl dark:shadow-black/20">
      <CardContent className="pt-6">
        <motion.div
          key={shakeKey}
          animate={shakeKey > 0 ? { x: [0, -4, 4, -4, 4, 0] } : {}}
          transition={{ duration: 0.4, ease: "easeInOut" }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !isLoading && !fileName && fileInputRef.current?.click()}
          className={cn(
            "relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors cursor-pointer",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border hover:border-muted-foreground/50 hover:bg-muted/30",
            (isLoading || fileName) && "cursor-default"
          )}
          layout
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="hidden"
          />

          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col items-center gap-3"
              >
                <Loader2 className="size-10 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">
                  Processing {fileName}...
                </p>
              </motion.div>
            ) : fileName ? (
              <motion.div
                key="file"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col items-center gap-3"
              >
                <FileText className="size-10 text-primary" />
                <p className="text-sm font-medium text-foreground">
                  {fileName}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleReset()
                  }}
                >
                  <X className="size-3.5" />
                  Remove
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key="idle"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col items-center gap-3"
              >
                <motion.div
                  animate={isDragging ? { scale: 1.1 } : { scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <UploadIcon
                    className={cn(
                      "size-10 transition-colors",
                      isDragging
                        ? "text-primary"
                        : "text-muted-foreground"
                    )}
                  />
                </motion.div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">
                    {isDragging
                      ? "Drop your CSV file here"
                      : "Drag & drop a CSV file here"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    or click to browse files
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-4 overflow-hidden"
            >
              <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
                {error}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  )
}
