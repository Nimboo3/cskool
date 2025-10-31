import * as React from "react";
import { cn } from "@/lib/utils";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export interface ResponsiveTableProps {
  caption?: string;
  headers: React.ReactNode[];
  rows: React.ReactNode[][];
  className?: string;
}

export function ResponsiveTable({ caption, headers, rows, className }: ResponsiveTableProps) {
  return (
    <div className={cn("w-full", className)}>
      <div className="hidden sm:block">
        <Table>
          {caption && <TableCaption>{caption}</TableCaption>}
          <TableHeader>
            <TableRow>
              {headers.map((h, i) => (
                <TableHead key={i}>{h}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((cells, r) => (
              <TableRow key={r}>
                {cells.map((cell, c) => (
                  <TableCell key={c}>{cell}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Stacked cards on mobile */}
      <div className="sm:hidden space-y-3">
        {rows.map((cells, r) => (
          <div key={r} className="border border-secondary-200 rounded-lg p-4 bg-white">
            {cells.map((cell, c) => (
              <div key={c} className="py-1 first:pt-0 last:pb-0">
                <div className="text-xs uppercase text-secondary-500">{headers[c]}</div>
                <div className="text-secondary-900">{cell}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default ResponsiveTable;
