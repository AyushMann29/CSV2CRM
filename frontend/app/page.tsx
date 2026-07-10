"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { UploadZone } from "@/components/upload-zone"
import { PreviewTable } from "@/components/preview-table"
import { ResultsTable } from "@/components/results-table"
import { ThemeToggle } from "@/components/theme-toggle"
import { ErrorDisplay } from "@/components/error-display"
import { ProgressIndicator } from "@/components/progress-indicator"
import { Button } from "@/components/ui/button"
import { extractCRMData } from "@/lib/api"
import type { ExtractResponse } from "@/types/crm"
import { FileUp, CheckCircle2, Inbox } from "lucide-react"

type AppView = "upload" | "preview" | "progress" | "results"

const pageTransition = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] as const },
}

export default function Home() {
  const [parsedData, setParsedData] = useState<Record<string, string>[] | null>(null)
  const [headers, setHeaders] = useState<string[]>([])
  const [view, setView] = useState<AppView>("upload")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [extractResult, setExtractResult] = useState<ExtractResponse | null>(null)

  const handleFileParsed = (data: Record<string, string>[], _rawText: string) => {
    if (data.length === 0) {
      setError("CSV file contains no data rows.")
      return
    }
    setParsedData(data)
    setHeaders(data.length > 0 ? Object.keys(data[0]) : [])
    setView("preview")
    setError(null)
  }

  const handleConfirmImport = async () => {
    if (!parsedData) return
    setIsLoading(true)
    setView("progress")
    setError(null)
    try {
      const result = await extractCRMData(parsedData, headers)
      setExtractResult(result)
      setView("results")
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred")
      setView("preview")
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setParsedData(null)
    setHeaders([])
    setView("upload")
    setError(null)
    setExtractResult(null)
  }

  return (
    <div className="bg-grid-pattern relative flex flex-1 flex-col items-center px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background pointer-events-none" />

      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-[1] w-full max-w-6xl space-y-6 sm:space-y-8"
      >
        <div className="text-center">
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl"
          >
            AI CSV Importer
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            className="mt-2 text-sm text-muted-foreground sm:text-base"
          >
            Upload a CSV file to extract CRM lead data
          </motion.p>
        </div>

        <AnimatePresence mode="wait">
          {view === "upload" && (
            <motion.div key="upload" {...pageTransition}>
              <UploadZone onFileParsed={handleFileParsed} />

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="mt-6 flex flex-col items-center gap-3 text-center"
              >
                <div className="flex items-center gap-6 text-xs text-muted-foreground sm:gap-8 sm:text-sm">
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block size-1.5 rounded-full bg-green-500" />
                    Facebook Ads
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block size-1.5 rounded-full bg-blue-500" />
                    Google Ads
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block size-1.5 rounded-full bg-purple-500" />
                    Excel / Custom
                  </span>
                </div>
              </motion.div>
            </motion.div>
          )}

          {view === "preview" && parsedData && (
            <motion.div key="preview" {...pageTransition} className="space-y-4 sm:space-y-6">
              {parsedData.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-8 text-center sm:p-12"
                >
                  <Inbox className="size-12 text-muted-foreground/50" />
                  <h3 className="mt-4 text-lg font-semibold text-foreground">No Data Found</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    The CSV file appears to be empty or has no valid rows.
                  </p>
                  <Button variant="outline" className="mt-6" onClick={handleReset}>
                    Upload Another File
                  </Button>
                </motion.div>
              ) : (
                <>
                  <div className="rounded-lg border border-border bg-muted/30 p-3 text-sm text-muted-foreground sm:p-4">
                    <p>
                      Parsed{" "}
                      <span className="font-medium text-foreground">{parsedData.length}</span>{" "}
                      rows across{" "}
                      <span className="font-medium text-foreground">{headers.length}</span>{" "}
                      columns.
                    </p>
                  </div>

                  <PreviewTable data={parsedData} headers={headers} />

                  {error && (
                    <ErrorDisplay
                      message={error}
                      onRetry={handleConfirmImport}
                      onDismiss={() => setError(null)}
                    />
                  )}

                  <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <Button variant="outline" onClick={handleReset}>
                      Upload New File
                    </Button>
                    <Button onClick={handleConfirmImport} disabled={isLoading}>
                      Confirm Import
                    </Button>
                  </div>
                </>
              )}
            </motion.div>
          )}

          {view === "progress" && (
            <motion.div key="progress" {...pageTransition}>
              <ProgressIndicator isComplete={false} />
            </motion.div>
          )}

          {view === "results" && extractResult && (
            <motion.div key="results" {...pageTransition} className="space-y-4 sm:space-y-6">
              {extractResult.records.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-8 text-center sm:p-12"
                >
                  <Inbox className="size-12 text-muted-foreground/50" />
                  <h3 className="mt-4 text-lg font-semibold text-foreground">No Records Imported</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    No valid CRM records were found. Records need at least an email or mobile number.
                  </p>
                  <Button variant="outline" className="mt-6" onClick={handleReset}>
                    Upload Another File
                  </Button>
                </motion.div>
              ) : (
                <>
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.4 }}
                    className="flex flex-col items-center gap-3 rounded-xl border border-green-500/20 bg-green-500/5 p-4 text-center sm:p-6"
                  >
                    <CheckCircle2 className="size-8 text-green-600 dark:text-green-400" />
                    <div>
                      <h3 className="text-base font-semibold text-foreground sm:text-lg">
                        Import Complete
                      </h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Successfully imported{" "}
                        <span className="font-semibold text-green-600 dark:text-green-400">
                          {extractResult.metadata.imported}
                        </span>{" "}
                        of {extractResult.metadata.total} records
                        {extractResult.metadata.skipped > 0 && (
                          <> ({extractResult.metadata.skipped} skipped)</>
                        )}
                      </p>
                    </div>
                  </motion.div>

                  <ResultsTable
                    records={extractResult.records}
                    metadata={extractResult.metadata}
                  />

                  <div className="flex justify-end">
                    <Button variant="outline" onClick={handleReset}>
                      <FileUp className="mr-2 h-4 w-4" />
                      Upload New File
                    </Button>
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
