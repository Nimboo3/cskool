import { NextResponse } from 'next/server'
import { createSSRClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({ access_token: null, refresh_token: null }))
    const { access_token, refresh_token } = body
    
    console.log('[Session API] Received session sync request');
    
    if (!access_token || !refresh_token) {
      console.error('[Session API] Missing tokens');
      return NextResponse.json({ error: 'missing tokens' }, { status: 400 })
    }

    const supabase = await createSSRClient()
    const { data, error } = await supabase.auth.setSession({ access_token, refresh_token })
    
    if (error) {
      console.error('[Session API] Set session error:', error.message);
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    console.log('[Session API] Session set successfully, user:', data.user?.email);
    
    // Return success response with explicit cookie hints
    const response = new NextResponse(JSON.stringify({ success: true }), { 
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      }
    })
    
    return response
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'unknown error'
    console.error('[Session API] Exception:', msg);
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}