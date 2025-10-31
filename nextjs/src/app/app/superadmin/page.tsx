import { requireRole } from '@/lib/supabase/helpers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Building2, Calendar, Users } from 'lucide-react'

export default async function SuperadminPage() {
  const res = await requireRole('superadmin')
  if (!res.ok) return redirect(res.redirect || '/app')
  
  return (
    <div className="container mx-auto py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Superadmin Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Manage the entire system: schools, academic years, and global settings.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Link href="/app/superadmin/schools">
          <div className="group relative overflow-hidden rounded-lg border bg-background p-6 hover:shadow-lg transition-all cursor-pointer">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <Building2 className="h-10 w-10 text-primary" />
                <h3 className="font-semibold text-xl">Schools Management</h3>
                <p className="text-sm text-muted-foreground">
                  Create, edit, and manage all schools in the system
                </p>
              </div>
            </div>
            <Button variant="ghost" className="mt-4 w-full group-hover:bg-primary group-hover:text-primary-foreground">
              Manage Schools →
            </Button>
          </div>
        </Link>

        <Link href="/app/superadmin/academic-years">
          <div className="group relative overflow-hidden rounded-lg border bg-background p-6 hover:shadow-lg transition-all cursor-pointer">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <Calendar className="h-10 w-10 text-primary" />
                <h3 className="font-semibold text-xl">Academic Years</h3>
                <p className="text-sm text-muted-foreground">
                  Configure academic year periods and set active year
                </p>
              </div>
            </div>
            <Button variant="ghost" className="mt-4 w-full group-hover:bg-primary group-hover:text-primary-foreground">
              Manage Years →
            </Button>
          </div>
        </Link>

        <Link href="/app/superadmin/users">
          <div className="group relative overflow-hidden rounded-lg border bg-background p-6 hover:shadow-lg transition-all cursor-pointer">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <Users className="h-10 w-10 text-primary" />
                <h3 className="font-semibold text-xl">User Management</h3>
                <p className="text-sm text-muted-foreground">
                  Assign roles and manage user permissions
                </p>
              </div>
            </div>
            <Button variant="ghost" className="mt-4 w-full group-hover:bg-primary group-hover:text-primary-foreground">
              Manage Users →
            </Button>
          </div>
        </Link>
      </div>

      <div className="rounded-lg border p-6 bg-muted/50">
        <h2 className="text-xl font-semibold mb-4">Quick Stats</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Total Schools</p>
            <p className="text-2xl font-bold">-</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Active Users</p>
            <p className="text-2xl font-bold">-</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Current Academic Year</p>
            <p className="text-2xl font-bold">-</p>
          </div>
        </div>
      </div>
    </div>
  )
}
