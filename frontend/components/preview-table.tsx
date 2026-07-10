"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"

interface PreviewTableProps {
  data: Record<string, string>[]
  headers: string[]
}

const INITIAL_ROWS = 50
const ROWS_PER_PAGE = 50

export function PreviewTable({ data, headers }: PreviewTableProps) {
  const [visibleRows, setVisibleRows] = useState(INITIAL_ROWS)

  const rowsToShow = data.slice(0, visibleRows)
  const hasMore = visibleRows < data.length

  return (
    <div className="w-full space-y-3 sm:space-y-4">
      <div className="overflow-auto rounded-lg border border-border max-h-[300px] sm:max-h-[400px] lg:max-h-[500px]">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/80 hover:bg-muted/80">
              {headers.map((header) => (
                <TableHead
                  key={header}
                  className="sticky top-0 z-10 bg-muted/80 font-semibold text-foreground shadow-sm text-xs sm:text-sm"
                >
                  {header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rowsToShow.map((row, rowIndex) => (
              <motion.tr
                key={rowIndex}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.2,
                  delay: Math.min(rowIndex * 0.02, 1.0),
                }}
                className={`border-b border-border/50 ${
                  rowIndex % 2 === 0 ? "bg-background" : "bg-muted/20"
                } hover:bg-muted/50`}
              >
                {headers.map((header) => (
                  <TableCell key={header} className="text-xs sm:text-sm">
                    {row[header] ?? ""}
                  </TableCell>
                ))}
              </motion.tr>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between px-1">
        <p className="text-xs text-muted-foreground sm:text-sm">
          Showing {rowsToShow.length} of {data.length} rows
        </p>
        {hasMore && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setVisibleRows((prev) => prev + ROWS_PER_PAGE)}
          >
            Show more ({data.length - visibleRows} remaining)
          </Button>
        )}
      </div>
    </div>
  )
}
