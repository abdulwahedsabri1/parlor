
'use client';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { cn } from '@/lib/utils';
import { WebsiteHeader } from '@/components/website/WebsiteHeader';
import { WebsiteFooter } from '@/components/website/WebsiteFooter';
import { ThemeProvider } from '@/components/ThemeProvider';
import { FirebaseClientProvider, useFirebaseLoading } from '@/firebase/client-provider';
import { usePathname } from 'next/navigation';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

function AppContent({ children }: { children: React.ReactNode }) {
    const { isFirebaseLoading } = useFirebaseLoading();
    const pathname = usePathname();

    const isDashboardRoute = pathname.startsWith('/dashboard');
    const isAuthRoute = pathname.startsWith('/login') || pathname.startsWith('/signup');

    if (isFirebaseLoading && !isDashboardRoute) {
        return (
            <div className="flex h-screen items-center justify-center bg-background text-foreground">
                <p>Loading GlamFlow...</p>
            </div>
        );
    }

    if (isDashboardRoute || isAuthRoute) {
        return <>{children}</>;
    }
    
    return (
        <div className="flex flex-col min-h-screen bg-background font-sans">
            <WebsiteHeader />
            <main className="flex-grow">{children}</main>
            <WebsiteFooter />
        </div>
    );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>GlamFlow Salon</title>
        <meta name="description" content="Manage your salon with elegance and ease." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={cn('font-sans antialiased', inter.className, 'min-h-screen bg-background')}>
        <FirebaseClientProvider>
          <ThemeProvider>
            <AppContent>{children}</AppContent>
          </ThemeProvider>
        </FirebaseClientProvider>
        <Toaster />
      </body>
    </html>
  );
}
