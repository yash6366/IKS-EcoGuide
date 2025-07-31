
import type { Metadata } from 'next';
import './globals.css';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppLayout } from '@/components/layout/AppLayout';
import { Toaster } from "@/components/ui/toaster";
import { LanguageProvider } from '@/contexts/LanguageContext';
import { AuthProvider } from '@/contexts/AuthContext'; // Import AuthProvider

export const metadata: Metadata = {
  title: 'IKS EcoGuide', // This title can be made dynamic if needed later
  description: 'Promoting sustainable practices inspired by Indian Knowledge Systems.', // This too
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`antialiased`}>
        <AuthProvider> {/* Wrap with AuthProvider */}
          <LanguageProvider> {/* Wrap with LanguageProvider */}
            <SidebarProvider defaultOpen={true}>
              <AppLayout>
                {children}
              </AppLayout>
            </SidebarProvider>
            <Toaster />
          </LanguageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
