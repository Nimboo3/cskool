import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { Role } from '@/lib/types/roles'

export async function updateSession(request: NextRequest) {
    let supabaseResponse = NextResponse.next({
        request,
    })

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll()
                },
                setAll(cookiesToSet: Array<{ name: string; value: string; options?: {
                    domain?: string
                    expires?: Date
                    httpOnly?: boolean
                    maxAge?: number
                    path?: string
                    sameSite?: true | false | 'lax' | 'strict' | 'none'
                    secure?: boolean
                } }>) {
                    cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
                    supabaseResponse = NextResponse.next({ request })
                    cookiesToSet.forEach(({ name, value, options }) => {
                        if (options) {
                            supabaseResponse.cookies.set(name, value, options)
                        } else {
                            supabaseResponse.cookies.set(name, value)
                        }
                    })
                },
            },
        }
    )

    // Do not run code between createServerClient and
    // supabase.auth.getUser(). A simple mistake could make it very hard to debug
    // issues with users being randomly logged out.

    // IMPORTANT: DO NOT REMOVE auth.getUser()

    const {data: user} = await supabase.auth.getUser()
    const path = request.nextUrl.pathname
    // Require auth for /app/*
    if ((!user || !user.user) && path.startsWith('/app')) {
        const url = request.nextUrl.clone()
        url.pathname = '/auth/login'
        const res = NextResponse.redirect(url)
        // Preserve Supabase cookies across redirects to avoid session loss
        for (const cookie of supabaseResponse.cookies.getAll()) {
            res.cookies.set(cookie)
        }
        return res
    }

    // Lightweight role-based redirects without breaking existing pages
    if (user && path === '/app') {
        type ProfileRole = { role: Role | null }
        const userId = user.user?.id
        const { data } = userId ? await supabase
            .from('profiles')
            .select('role')
            .eq('id', userId)
            .maybeSingle() : { data: null }

        const profile = (data as ProfileRole | null)
        const role = (profile?.role || undefined) as Role | undefined
        const roleToPath: Record<string, string> = {
            superadmin: '/app/superadmin',
            school_admin: '/app/school-admin',
            teacher: '/app/teacher',
            parent: '/app/parent',
        }
        const target = role ? roleToPath[role] : null
        if (target) {
            const url = request.nextUrl.clone()
            url.pathname = target
            const res = NextResponse.redirect(url)
            for (const cookie of supabaseResponse.cookies.getAll()) {
                res.cookies.set(cookie)
            }
            return res
        }
    }

    // Optional cross-role guard for known sections (non-fatal)
    if (user && (path.startsWith('/app/superadmin') || path.startsWith('/app/school-admin') || path.startsWith('/app/teacher') || path.startsWith('/app/parent'))) {
        type ProfileRole2 = { role: Role | null }
        const userId = user.user?.id
        const { data } = userId ? await supabase
            .from('profiles')
            .select('role')
            .eq('id', userId)
            .maybeSingle() : { data: null }
        const profile = (data as ProfileRole2 | null)
        const role = (profile?.role || undefined) as Role | undefined
        const allowed =
            (path.startsWith('/app/superadmin') && role === 'superadmin') ||
            (path.startsWith('/app/school-admin') && role === 'school_admin') ||
            (path.startsWith('/app/teacher') && role === 'teacher') ||
            (path.startsWith('/app/parent') && role === 'parent')
        if (!allowed) {
            const url = request.nextUrl.clone()
            url.pathname = '/app'
            const res = NextResponse.redirect(url)
            for (const cookie of supabaseResponse.cookies.getAll()) {
                res.cookies.set(cookie)
            }
            return res
        }
    }

    // IMPORTANT: You *must* return the supabaseResponse object as it is.
    // If you're creating a new response object with NextResponse.next() make sure to:
    // 1. Pass the request in it, like so:
    //    const myNewResponse = NextResponse.next({ request })
    // 2. Copy over the cookies, like so:
    //    myNewResponse.cookies.setAll(supabaseResponse.cookies.getAll())
    // 3. Change the myNewResponse object to fit your needs, but avoid changing
    //    the cookies!
    // 4. Finally:
    //    return myNewResponse
    // If this is not done, you may be causing the browser and server to go out
    // of sync and terminate the user's session prematurely!

    return supabaseResponse
}