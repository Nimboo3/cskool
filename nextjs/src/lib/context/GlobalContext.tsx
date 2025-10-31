// src/lib/context/GlobalContext.tsx
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { createSPASassClient } from '@/lib/supabase/client';


type User = {
    email: string;
    id: string;
    registered_at: Date;
    role?: string;
};

interface GlobalContextType {
    loading: boolean;
    user: User | null;  // Add this
}

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

export function GlobalProvider({ children }: { children: React.ReactNode }) {
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState<User | null>(null);  // Add this

    useEffect(() => {
        async function loadData() {
            try {
                const supabase = await createSPASassClient();
                const client = supabase.getSupabaseClient();

                // Get user data - use getUser() instead of getSession() for server validation
                const { data: { user }, error } = await client.auth.getUser();
                
                if (error || !user) {
                    console.error('Error loading user:', error);
                    // Only redirect if we're sure there's no valid session
                    // Give the middleware a chance to handle the redirect
                    setUser(null);
                } else {
                    // Fetch user profile to get role
                    const { data: profile } = await client
                        .from('profiles')
                        .select('role')
                        .eq('id', user.id)
                        .single();

                    setUser({
                        email: user.email!,
                        id: user.id,
                        registered_at: new Date(user.created_at),
                        role: profile?.role
                    });
                }

            } catch (error) {
                console.error('Error loading data:', error);
                setUser(null);
            } finally {
                setLoading(false);
            }
        }

        loadData();
    }, []);

    return (
        <GlobalContext.Provider value={{ loading, user }}>
            {children}
        </GlobalContext.Provider>
    );
}

export const useGlobal = () => {
    const context = useContext(GlobalContext);
    if (context === undefined) {
        throw new Error('useGlobal must be used within a GlobalProvider');
    }
    return context;
};