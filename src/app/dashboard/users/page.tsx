
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useCollection, useFirestore, useMemoFirebase, useUser, useDoc } from '@/firebase';
import type { User } from '@/lib/types';
import { collection, doc } from 'firebase/firestore';
import { format, parseISO } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

export default function UsersPage() {
  const firestore = useFirestore();
  const { user: currentUser, isUserLoading } = useUser();
  const { toast } = useToast();
  
  const currentUserDocRef = useMemoFirebase(() => currentUser ? doc(firestore!, 'users', currentUser.uid) : null, [currentUser, firestore]);
  const { data: currentUserDoc } = useDoc<User>(currentUserDocRef);
  
  const usersCollection = useMemoFirebase(() => firestore ? collection(firestore!, 'users') : null, [firestore]);
  const { data: users, isLoading: isLoadingUsers } = useCollection<User>(usersCollection);

  const isAdmin = currentUserDoc?.role === 'admin';

  const handleRoleChange = (userId: string, newRole: 'admin' | 'user') => {
    if (!firestore || !isAdmin) return;
    
    // Prevent changing the owner's role
    const targetUser = users?.find(u => u.id === userId);
    if (targetUser?.email === 'glamflow@qutub.com') {
      toast({
        variant: 'destructive',
        title: 'Action Forbidden',
        description: 'The owner\'s role cannot be changed.',
      });
      return;
    }
    
    const userDocRef = doc(firestore, 'users', userId);
    updateDocumentNonBlocking(userDocRef, { role: newRole });
    toast({
      title: 'Role Updated',
      description: `The user's role has been changed to ${newRole}.`,
    });
  };
  
  const isLoading = isUserLoading || isLoadingUsers;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-headline tracking-tight">
          Users
        </h1>
      </div>

      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="font-headline">Registered Users</CardTitle>
          <CardDescription>
            View and manage all users who have signed up for the application.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="w-full whitespace-nowrap">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Date Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center">
                      Loading users...
                    </TableCell>
                  </TableRow>
                ) : !users || users.length === 0 ? (
                   <TableRow>
                    <TableCell colSpan={3} className="text-center">
                      No users have signed up yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.email}</TableCell>
                      <TableCell>
                        {user.email === 'glamflow@qutub.com' ? (
                           <Badge variant={'default'}>Owner</Badge>
                        ) : isAdmin ? (
                          <Select value={user.role} onValueChange={(newRole: 'admin' | 'user') => handleRoleChange(user.id, newRole)}>
                            <SelectTrigger className="w-32 h-8">
                              <SelectValue placeholder="Select role" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="user">User</SelectItem>
                            </SelectContent>
                          </Select>
                        ): (
                           <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>{user.role}</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {user.createdAt ? format(parseISO(user.createdAt), 'PPP') : 'N/A'}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
