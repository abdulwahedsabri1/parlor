'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Flame, LogIn, LogOut, Menu, UserPlus, LayoutDashboard } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useState }from 'react';
import { useUser } from '@/firebase';
import { useLogout } from '@/hooks/use-logout';

const navLinks = [
  { href: '#home', label: 'Home' },
  { href: '#services', label: 'Services' },
  { href: '#about', label: 'About' },
  { href: '#contact', label: 'Contact' },
  { href: '#loyalty', label: 'Loyalty' },
];

function HeaderContent() {
  const pathname = usePathname();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const { user, isUserLoading } = useUser();
  const { handleLogout, isLoggingOut } = useLogout();
  const [activeLink, setActiveLink] = useState('#home');

  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (pathname === '/') {
      e.preventDefault();
      const targetId = href.substring(1);
      const targetElement = document.getElementById(targetId);
      if (targetElement) {
        window.scrollTo({
          top: targetElement.offsetTop - 80, // Adjust for header height
          behavior: 'smooth',
        });
        setActiveLink(href);
        setIsSheetOpen(false);
      }
    }
  };

  const renderNavLinks = (isMobile = false) =>
    navLinks.map((link) => {
       const isExternalPage = pathname !== '/';
       const linkHref = isExternalPage ? `/${link.href}` : link.href;

       return (
        <Link
            key={link.href}
            href={linkHref}
            onClick={(e) => handleScroll(e, link.href)}
            className={cn(
            'transition-all duration-300 ease-in-out text-sm font-medium relative after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-primary after:transition-all after:duration-300',
            activeLink === link.href && pathname === '/'
                ? 'text-primary font-semibold after:w-full'
                : 'text-foreground/70 hover:text-primary hover:after:w-full',
            isMobile
                ? 'py-3 text-lg'
                : 'text-sm'
            )}
        >
            {link.label}
        </Link>
       )
    });

  const isOwner = user?.email === 'glamflow@qutub.com';

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
      <div className="container flex h-16 max-w-screen-2xl items-center">
        <Link href="/" className="flex items-center space-x-2 mr-6">
            <Flame className="h-6 w-6 text-primary" />
            <span className="font-bold font-headline inline-block text-xl">
                GlamFlow Salon
            </span>
        </Link>
        
        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
          {renderNavLinks()}
        </nav>

        <div className="flex flex-1 items-center justify-end space-x-2">
            <div className="hidden sm:flex items-center space-x-2">
                {isOwner && (
                  <Button asChild variant="outline" className="rounded-full transition-all duration-300 hover:shadow-lg hover:scale-105">
                    <Link href="/dashboard"><LayoutDashboard size={16} className="mr-2"/>Dashboard</Link>
                  </Button>
                )}
                <Button asChild className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg hover:scale-105 transition-all duration-300">
                    <Link href="/book">Book Now</Link>
                </Button>
                 {isUserLoading ? null : user ? (
                    <Button onClick={handleLogout} disabled={isLoggingOut} variant="ghost" className="items-center gap-2 text-muted-foreground hover:text-primary rounded-full">
                        <LogOut size={16} /> Logout
                    </Button>
                  ) : (
                    <>
                        <Button asChild variant="ghost" className="items-center gap-2 text-muted-foreground hover:text-primary rounded-full">
                            <Link href="/login"><LogIn size={16} /> Login</Link>
                        </Button>
                    </>
                  )}
            </div>

            <div className="flex items-center md:hidden">
                <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                    <SheetTrigger asChild>
                    <Button variant="outline" size="icon">
                        <Menu className="h-4 w-4" />
                        <span className="sr-only">Open menu</span>
                    </Button>
                    </SheetTrigger>
                    <SheetContent side="right" className="glassmorphism">
                        <SheetHeader>
                            <SheetTitle className="sr-only">Menu</SheetTitle>
                        </SheetHeader>
                    <nav className="flex flex-col space-y-2 mt-6">
                        {renderNavLinks(true)}
                    </nav>
                    <div className="mt-6 space-y-2">
                        {user ? (
                            <>
                                {isOwner && (
                                     <Button asChild variant="outline" className="w-full">
                                        <Link href="/dashboard" onClick={() => setIsSheetOpen(false)}><LayoutDashboard size={16} className="mr-2"/>Dashboard</Link>
                                    </Button>
                                )}
                                <Button onClick={() => { handleLogout(); setIsSheetOpen(false); }} disabled={isLoggingOut} variant="outline" className="w-full">
                                    <LogOut size={16} className="mr-2"/> Logout
                                </Button>
                            </>
                        ) : (
                            <>
                            <Button asChild variant="outline" className="w-full">
                                <Link href="/login" onClick={() => setIsSheetOpen(false)}><LogIn size={16} className="mr-2"/> Login</Link>
                            </Button>
                            <Button asChild variant="outline" className="w-full">
                                <Link href="/signup" onClick={() => setIsSheetOpen(false)}><UserPlus size={16} className="mr-2"/> Sign Up</Link>
                            </Button>
                            </>
                        )}
                         <Button asChild className="w-full bg-primary text-primary-foreground">
                            <Link href="/book" onClick={() => setIsSheetOpen(false)}>Book Now</Link>
                        </Button>
                    </div>
                    </SheetContent>
                </Sheet>
            </div>
        </div>
      </div>
    </header>
  );
}

export function WebsiteHeader() {
  return (
    <HeaderContent />
  )
}
