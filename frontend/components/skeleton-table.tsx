"use client"

import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"

interface SkeletonTableProps {
  rows?: number
  columns?: number
}

export function SkeletonTable({ rows = 5, columns = 6 }: SkeletonTableProps) {
  return (
    <div className="w-full space-y-4">
      <div className="overflow-auto rounded-lg border border-border max-h-[500px]">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/80 hover:bg-muted/80">
              {Array.from({ length: columns }).map((_, i) => (
                <TableHead
                  key={i}
                  className="sticky top-0 z-10 bg-muted/80 shadow-sm"
                >
                  <div className="h-4 w-20 animate-pulse rounded bg-muted-foreground/20" />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: rows }).map((_, rowIndex) => (
              <TableRow
                key={rowIndex}
                className={`${rowIndex % 2 === 0 ? "bg-background" : "bg-muted/20"}`}
              >
                {Array.from({ length: columns }).map((_, colIndex) => (
                  <TableCell key={colIndex}>
                    <div
                      className="h-4 animate-pulse rounded bg-muted-foreground/15"
                      style={{ width: `${50 + Math.random() * 50}%` }}
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
