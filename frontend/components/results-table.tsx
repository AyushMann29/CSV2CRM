"use client"

import { motion } from "framer-motion"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"
import type { CRMRecord, ExtractMetadata, CRMStatus } from "@/types/crm"

const STATUS_STYLES: Record<CRMStatus, string> = {
  GOOD_LEAD_FOLLOW_UP:
    "bg-green-500/10 text-green-700 border-green-500/30 dark:text-green-400",
  DID_NOT_CONNECT:
    "bg-yellow-500/10 text-yellow-700 border-yellow-500/30 dark:text-yellow-400",
  BAD_LEAD:
    "bg-red-500/10 text-red-700 border-red-500/30 dark:text-red-400",
  SALE_DONE:
    "bg-blue-500/10 text-blue-700 border-blue-500/30 dark:text-blue-400",
}

const STATUS_LABELS: Record<CRMStatus, string> = {
  GOOD_LEAD_FOLLOW_UP: "Good Lead",
  DID_NOT_CONNECT: "No Connect",
  BAD_LEAD: "Bad Lead",
  SALE_DONE: "Sale Done",
}

const DATA_SOURCE_LABELS: Record<string, string> = {
  leads_on_demand: "Leads On Demand",
  meridian_tower: "Meridian Tower",
  eden_park: "Eden Park",
  varah_swamy: "Varah Swamy",
  sarjapur_plots: "Sarjapur Plots",
}

interface ResultsTableProps {
  records: CRMRecord[]
  metadata: ExtractMetadata
}

export function ResultsTable({ records, metadata: _metadata }: ResultsTableProps) {
  return (
    <div className="space-y-3 sm:space-y-4">
      {records.length > 0 && (
        <div className="overflow-auto rounded-lg border border-border max-h-[300px] sm:max-h-[400px] lg:max-h-[500px]">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/80 hover:bg-muted/80">
                <TableHead className="sticky top-0 z-10 bg-muted/80 font-semibold text-foreground shadow-sm text-xs sm:text-sm">
                  Name
                </TableHead>
                <TableHead className="sticky top-0 z-10 bg-muted/80 font-semibold text-foreground shadow-sm text-xs sm:text-sm">
                  Email
                </TableHead>
                <TableHead className="sticky top-0 z-10 bg-muted/80 font-semibold text-foreground shadow-sm text-xs sm:text-sm">
                  Mobile
                </TableHead>
                <TableHead className="sticky top-0 z-10 bg-muted/80 font-semibold text-foreground shadow-sm text-xs sm:text-sm">
                  Company
                </TableHead>
                <TableHead className="sticky top-0 z-10 bg-muted/80 font-semibold text-foreground shadow-sm text-xs sm:text-sm">
                  City
                </TableHead>
                <TableHead className="sticky top-0 z-10 bg-muted/80 font-semibold text-foreground shadow-sm text-xs sm:text-sm">
                  State
                </TableHead>
                <TableHead className="sticky top-0 z-10 bg-muted/80 font-semibold text-foreground shadow-sm text-xs sm:text-sm">
                  Status
                </TableHead>
                <TableHead className="sticky top-0 z-10 bg-muted/80 font-semibold text-foreground shadow-sm text-xs sm:text-sm">
                  Source
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((record, i) => (
                <motion.tr
                  key={i}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.2,
                    delay: Math.min(i * 0.03, 1.5),
                  }}
                  className={`border-b border-border/50 ${
                    i % 2 === 0 ? "bg-background" : "bg-muted/20"
                  }`}
                >
                  <TableCell className="font-medium text-foreground text-xs sm:text-sm">
                    {record.name || "\u2014"}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs sm:text-sm">
                    {record.email || "\u2014"}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs sm:text-sm">
                    {record.mobile_without_country_code
                      ? `${record.country_code ? `+${record.country_code} ` : ""}${record.mobile_without_country_code}`
                      : "\u2014"}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs sm:text-sm">
                    {record.company || "\u2014"}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs sm:text-sm">
                    {record.city || "\u2014"}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs sm:text-sm">
                    {record.state || "\u2014"}
                  </TableCell>
                  <TableCell>
                    {record.crm_status ? (
                      <Badge
                        className={STATUS_STYLES[record.crm_status]}
                      >
                        {STATUS_LABELS[record.crm_status]}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground">{"\u2014"}</span>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs sm:text-sm">
                    {record.data_source
                      ? DATA_SOURCE_LABELS[record.data_source] || record.data_source
                      : "\u2014"}
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
