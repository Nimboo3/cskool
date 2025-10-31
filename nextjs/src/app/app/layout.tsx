// src/app/app/layout.tsx
import AppLayout from '@/components/AppLayout';
import { GlobalProvider } from '@/lib/context/GlobalContext';
import { TenantProvider } from '@/lib/context/TenantContext';

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <GlobalProvider>
            <TenantProvider>
                <AppLayout>{children}</AppLayout>
            </TenantProvider>
        </GlobalProvider>
    );
}