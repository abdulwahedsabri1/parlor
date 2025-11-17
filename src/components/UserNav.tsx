
'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { Staff } from '@/lib/types';
import { doc } from 'firebase/firestore';
import { CreditCard, Settings, User as UserIcon } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Skeleton } from './ui/skeleton';
import { useLogout } from '@/hooks/use-logout';

export function UserNav() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { handleLogout } = useLogout();

  const staffDocRef = useMemoFirebase(() => (user && firestore) ? doc(firestore, 'staff', user.uid) : null, [user, firestore]);
  const { data: staffData, isLoading: isLoadingStaff } = useDoc<Staff>(staffDocRef);

  const userDocRef = useMemoFirebase(() => (user && firestore) ? doc(firestore, 'users', user.uid) : null, [user, firestore]);
  const { data: userDoc, isLoading: isLoadingUser } = useDoc(userDocRef);
  
  if (isUserLoading || isLoadingStaff || isLoadingUser) {
    return (
        <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-9 rounded-full" />
            <Skeleton className="h-5 w-20 rounded-md" />
        </div>
    );
  }

  // Handle case where auth is disabled
  const isAuthDisabled = !user;
  const userRole = isAuthDisabled ? 'Admin' : (userDoc?.role === 'admin' ? 'Admin' : 'Staff');
  const userName = isAuthDisabled ? 'Guest Admin' : (staffData?.name || userDoc?.email || 'User');
  const userEmail = isAuthDisabled ? 'guest@glamflow.com' : (user?.email || '...');
  const avatarFallback = userName?.charAt(0)?.toUpperCase() || 'G';
  const profileLink = isAuthDisabled ? '#' : '/dashboard/settings';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-auto p-0 rounded-full group w-full flex items-center justify-start gap-2 text-left">
          <Avatar className="h-10 w-10 border-2 border-accent group-hover:border-accent/80 transition-colors">
            <AvatarImage
              src={isAuthDisabled ? `https://picsum.photos/seed/guest/100/100` : (staffData?.avatarUrl || `https://picsum.photos/seed/${userEmail}/100/100`)}
              alt={userName}
              data-ai-hint="woman portrait"
            />
            <AvatarFallback>{avatarFallback}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
              <span className="text-sm font-medium text-foreground group-hover:text-accent transition-colors">
                {userName}
              </span>
               <span className="text-xs text-muted-foreground">{userRole}</span>
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{userName}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {userEmail}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild disabled={isAuthDisabled}>
            <Link href={profileLink}>
              <UserIcon className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </Link>
          </DropdownMenuItem>
          {userRole === 'Admin' && (
            <DropdownMenuItem asChild>
                <Link href="/dashboard/settings">
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
                </Link>
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout}>
          <UserIcon className="mr-2 h-4 w-4" />
          <span>Logout</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
