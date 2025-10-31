'use client'

import Link from 'next/link'
import { AlertCircle } from 'lucide-react'

export function ActiveAYBanner() {
  return (
    <div className="rounded-lg border-2 border-amber-200 bg-amber-50 p-4 mb-6">
      <div className="flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-amber-900">No Active Academic Year</h3>
          <p className="text-sm text-amber-800 mt-1">
            You need to set an active academic year before managing class subjects or teacher assignments.
          </p>
          <Link 
            href="/app/school-admin/academic-years"
            className="inline-flex items-center mt-3 text-sm font-medium text-amber-900 hover:text-amber-950 underline underline-offset-2"
          >
            Go to Academic Years →
          </Link>
        </div>
      </div>
    </div>
  )
}
