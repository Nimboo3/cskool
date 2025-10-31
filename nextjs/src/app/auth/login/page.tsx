// src/app/auth/login/page.tsx
'use client';

import { createSPASassClient } from '@/lib/supabase/client';
import {useEffect, useState} from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import SSOButtons from '@/components/SSOButtons';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showMFAPrompt, setShowMFAPrompt] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        
        console.log('Login form submitted with email:', email);

        try {
            const client = await createSPASassClient();
            const { error: signInError } = await client.loginEmail(email, password);

            if (signInError) {
                console.error('Login error:', signInError);
                throw signInError;
            }
            
            console.log('Login successful, syncing session...');
            
            // Get the Supabase client and session
            const supabase = client.getSupabaseClient();
            
            // Wait for session to be fully established
            const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
            
            console.log('Session data:', sessionData?.session ? 'Session exists' : 'No session', sessionError);
            
            if (!sessionData.session) {
                throw new Error('Session not established after login');
            }
            
            // Sync session cookies on the server so middleware can see them
            try {
                const access_token = sessionData.session.access_token;
                const refresh_token = sessionData.session.refresh_token;
                
                console.log('Syncing session to server...');
                
                const response = await fetch('/api/auth/session', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ access_token, refresh_token })
                });
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('Session sync failed:', errorText);
                    throw new Error(`Session sync failed: ${errorText}`);
                }
                
                console.log('Session synced successfully');
                
                // Small delay to ensure cookies are written
                await new Promise(resolve => setTimeout(resolve, 200));
            } catch (e) {
                console.error('Session sync error:', e);
                throw e;
            }

            // Check if MFA is required
            const { data: mfaData, error: mfaError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

            if (mfaError) throw mfaError;

            if (mfaData.nextLevel === 'aal2' && mfaData.nextLevel !== mfaData.currentLevel) {
                setShowMFAPrompt(true);
            } else {
                // Ensure profile exists (idempotent, safe to call every login)
                console.log('Ensuring profile exists...');
                const { error: profileError } = await supabase.rpc('ensure_profile');
                if (profileError) {
                    console.warn('Profile creation warning:', profileError.message);
                }
                
                console.log('Redirecting to /app...');
                // Force a full page reload to ensure cookies and middleware are in sync
                router.push('/app');
                // Don't set loading to false here - let the page navigate
                return;
            }
        } catch (err) {
            console.error('Full login error:', err);
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError('An unknown error occurred');
            }
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        if(showMFAPrompt) {
            router.push('/auth/2fa');
        }
    }, [showMFAPrompt, router]);


    return (
        <div className="card-soft p-8 animate-fade-in-up">
            {error && (
                <div className="mb-6 p-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                    <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    <span>{error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-secondary-900 mb-2">
                        Email address
                    </label>
                    <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="block w-full appearance-none rounded-lg border border-secondary-300 px-4 py-3 shadow-sm placeholder-secondary-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all duration-200"
                        placeholder="you@school.com"
                    />
                </div>

                <div>
                    <label htmlFor="password" className="block text-sm font-semibold text-secondary-900 mb-2">
                        Password
                    </label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="block w-full appearance-none rounded-lg border border-secondary-300 px-4 py-3 shadow-sm placeholder-secondary-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all duration-200"
                        placeholder="••••••••"
                    />
                </div>

                <div className="flex items-center justify-between">
                    <div className="text-sm">
                        <Link href="/auth/forgot-password" className="font-medium text-primary-600 hover:text-primary-700 transition-colors">
                            Forgot your password?
                        </Link>
                    </div>
                </div>

                <div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex w-full justify-center items-center rounded-lg bg-gradient-to-r from-primary-500 to-primary-600 py-3 px-4 text-sm font-semibold text-white shadow-lg hover:shadow-xl hover:from-primary-600 hover:to-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200"
                    >
                        {loading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Signing in...
                            </>
                        ) : 'Sign in'}
                    </button>
                </div>
            </form>

            <SSOButtons onError={setError} />

            <div className="mt-6 text-center text-sm">
                <span className="text-secondary-600">Don&#39;t have an account?</span>
                {' '}
                <Link href="/auth/register" className="font-semibold text-primary-600 hover:text-primary-700 transition-colors">
                    Sign up
                </Link>
            </div>
        </div>
    );
}