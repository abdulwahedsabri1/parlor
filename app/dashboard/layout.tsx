
'use client';
import { Flame, Menu } from "lucide-react";
import Link from "next/link";
import { useDoc, useFirestore, useMemoFirebase, useUser } from "@/firebase";
import type { User } from "@/lib/types";
import { doc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SidebarNav } from "@/components/SidebarNav";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function DashboardContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const userDocRef = useMemoFirebase(() => (user && firestore ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userDoc, isLoading: isUserDocLoading } = useDoc<User>(userDocRef);

  const isOwner = user?.email === 'glamflow@qutub.com';

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    if (!isUserDocLoading && userDoc && !isOwner && userDoc.role !== 'admin') {
      router.push('/'); 
    }
  }, [userDoc, isUserDocLoading, router, isOwner]);
  
  const userRole = isOwner ? 'admin' : (userDoc?.role || 'user');
  const userName = user?.displayName || userDoc?.name || "Guest";
  
  if (isUserLoading || (user && !isOwner && isUserDocLoading)) {
      return (
        <div className="flex h-screen items-center justify-center bg-background">
            <p>Loading Dashboard...</p>
        </div>
      );
  }
  
  if (!user || (!isOwner && userRole !== 'admin')) {
    return (
        <div className="flex h-screen items-center justify-center bg-background">
            <p>Redirecting...</p>
        </div>
      );
  }

  return (
    <div className="flex min-h-screen bg-secondary/30">
      <div className="flex-1 flex flex-col">
        <header className="fixed top-0 left-0 bg-background/80 backdrop-blur-xl shadow-sm flex justify-between items-center px-4 sm:px-6 py-3 z-40 h-16 lg:right-64 right-0 transition-all duration-300 ease-in-out">
            <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
                <Flame className="w-6 h-6 text-primary" />
                <h1 className="text-2xl font-bold font-headline text-foreground">GlamFlow Salon</h1>
            </Link>

            <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                 <span className="text-muted-foreground text-lg font-medium">
                    Welcome, <span className="gold-gradient-text font-semibold">{userName}</span> 👋
                </span>
            </div>

          <div className="flex items-center gap-4">
            <div className="lg:hidden">
              <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Open menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-64 p-0 bg-background glassmorphism flex flex-col">
                   <SheetHeader className="sr-only">
                     <SheetTitle>Main Menu</SheetTitle>
                  </SheetHeader>
                  <div className="flex-grow">
                    <SidebarNav userRole={userRole} isMobile={true} onLinkClick={() => setIsSheetOpen(false)} />
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 bg-secondary/30 mt-16 lg:mr-64">
            {children}
        </main>
      </div>

      <aside className="fixed right-0 top-0 h-full w-64 bg-background/80 backdrop-blur-xl shadow-lg border-l border-border/50 hidden lg:flex flex-col">
        <div className="flex-grow">
          <SidebarNav userRole={userRole} isMobile={false} onLinkClick={() => {}} />
        </div>
      </aside>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardContent>{children}</DashboardContent>;
}
