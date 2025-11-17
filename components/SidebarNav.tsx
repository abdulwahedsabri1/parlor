
"use client";

import {
  CalendarDays,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Scissors,
  Settings,
  Users,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { User, Staff } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useLogout } from "@/hooks/use-logout";
import { useDoc, useFirestore, useUser as useFirebaseUser, useMemoFirebase } from "@/firebase";
import { doc } from 'firebase/firestore';
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import { Skeleton } from "./ui/skeleton";

const allLinks = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: <LayoutDashboard className="h-5 w-5" />,
    roles: ['admin', 'user'], 
  },
  {
    href: "/dashboard/appointments",
    label: "Appointments",
    icon: <CalendarDays className="h-5 w-5" />,
    roles: ['admin'],
  },
  {
    href: "/dashboard/staff",
    label: "Staff",
    icon: <Users className="h-5 w-5" />,
    roles: ['admin'],
  },
  {
    href: "/dashboard/services",
    label: "Services",
    icon: <Scissors className="h-5 w-5" />,
    roles: ['admin'],
  },
   {
    href: "/dashboard/revenue",
    label: "Revenue",
    icon: <Wallet className="h-5 w-5" />,
    roles: ['admin'],
  },
  {
    href: "/dashboard/reviews",
    label: "Reviews",
    icon: <MessageSquare className="h-5 w-5" />,
    roles: ['admin'],
  },
  {
    href: "/dashboard/users",
    label: "Users",
    icon: <Users className="h-5 w-5" />,
    roles: ['admin'],
  },
  {
    href: "/dashboard/settings",
    label: "Settings",
    icon: <Settings className="h-5 w-5" />,
    roles: ['admin'],
  },
];

interface SidebarNavProps {
  userRole: User['role'];
  isMobile: boolean;
  onLinkClick: () => void;
}

export function SidebarNav({ userRole, isMobile, onLinkClick }: SidebarNavProps) {
  const pathname = usePathname();
  const { handleLogout, isLoggingOut } = useLogout();
  const { user: firebaseUser, isUserLoading } = useFirebaseUser();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => (firebaseUser && firestore) ? doc(firestore, 'users', firebaseUser.uid) : null, [firebaseUser, firestore]);
  const { data: userDoc, isLoading: isUserDocLoading } = useDoc<User>(userDocRef);

  const staffDocRef = useMemoFirebase(() => (firebaseUser && firestore) ? doc(firestore, 'staff', firebaseUser.uid) : null, [firebaseUser, firestore]);
  const { data: staffData, isLoading: isStaffLoading } = useDoc<Staff>(staffDocRef);

  const filteredLinks = allLinks.filter(link => {
    return link.roles.includes(userRole);
  });
  
  const isLoading = isUserLoading || isUserDocLoading || isStaffLoading;
  const userName = userDoc?.name || firebaseUser?.displayName || "Admin";

  return (
    <nav className={cn("flex flex-col h-full", isMobile ? '' : 'justify-between')}>
      <div>
          <div className="flex items-center gap-3 p-3 h-16 border-b border-border/50">
              {isLoading ? (
                  <>
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="flex flex-col gap-1">
                          <Skeleton className="h-4 w-20" />
                          <Skeleton className="h-3 w-16" />
                      </div>
                  </>
              ) : (
                  <>
                      <Avatar className="h-10 w-10 border-2 border-primary">
                          <AvatarImage src={staffData?.avatarUrl || `https://picsum.photos/seed/${firebaseUser?.email}/100/100`} />
                          <AvatarFallback>{userName.charAt(0)?.toUpperCase() || 'A'}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                          <h3 className="text-sm font-semibold text-foreground">{userName}</h3>
                          <p className="text-xs text-muted-foreground">{userRole === 'admin' ? 'Salon Admin' : 'User'}</p>
                      </div>
                  </>
              )}
          </div>

          <div className={cn('flex-grow p-2 space-y-1', isMobile ? '' : 'mt-2')}>
            {filteredLinks.map((link) => {
              const isActive = pathname === link.href || (link.href !== "/dashboard" && pathname.startsWith(link.href));
              return (
                <Link href={link.href} passHref key={link.href}>
                  <Button
                    variant="ghost"
                    onClick={onLinkClick}
                    className={cn(
                      "w-full justify-start gap-3 rounded-lg transition-all duration-300",
                      isActive ? "bg-primary/10 text-primary font-semibold" : "hover:bg-primary/5 hover:text-primary",
                      "text-sm font-medium",
                    )}
                  >
                    {link.icon}
                    <span>{link.label}</span>
                  </Button>
                </Link>
              )
            })}
          </div>
      </div>
      <div className="mt-auto p-2 border-t border-border/50">
        <Button
          variant="ghost"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10 rounded-lg"
        >
          <LogOut />
          <span>{isLoggingOut ? 'Logging out...' : 'Logout'}</span>
        </Button>
      </div>
    </nav>
  );
}
