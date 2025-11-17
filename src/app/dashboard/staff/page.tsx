
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { MoreVertical, PlusCircle, Pencil, Trash2, CalendarDays } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase, useAuth, useUser } from '@/firebase';
import type { Staff, AttendanceRecord, User } from '@/lib/types';
import { collection, doc, writeBatch } from 'firebase/firestore';
import {
  updateDocumentNonBlocking,
} from '@/firebase/non-blocking-updates';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Switch } from '@/components/ui/switch';
import { format } from 'date-fns';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ScrollArea } from '@/components/ui/scroll-area';
import { createUserWithEmailAndPassword } from 'firebase/auth';

const isWithinOperatingHours = () => {
    const now = new Date();
    const day = now.getDay(); // Sunday: 0, Monday: 1, ..., Saturday: 6
    const hour = now.getHours();
    
    // Inactive on Sunday
    if (day === 0) return false;
    
    // Active from Monday to Saturday, 10 AM to 9 PM (21:00)
    return day >= 1 && day <= 6 && hour >= 10 && hour < 21;
};

export default function StaffPage() {
  const firestore = useFirestore();
  const auth = useAuth();
  const { user: currentUser } = useUser();
  const staffCollection = useMemoFirebase(() => firestore ? collection(firestore, 'staff') : null, [firestore]);
  const { data: staff, isLoading } = useCollection<Staff>(staffCollection);
  const { toast } = useToast();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [isTrackingActive, setIsTrackingActive] = useState(isWithinOperatingHours());

  useEffect(() => {
    const interval = setInterval(() => {
        setIsTrackingActive(isWithinOperatingHours());
    }, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  const roles: Staff['role'][] = ['Stylist', 'Manager', 'Receptionist', 'Assistant', 'Other'];

  const handleAddNew = () => {
    setSelectedStaff(null);
    setIsFormOpen(true);
  };

  const handleEdit = (staffMember: Staff) => {
    setSelectedStaff(staffMember);
    setIsFormOpen(true);
  };

  const handleDelete = (staffMember: Staff) => {
    // Prevent owner from being deleted
    if (staffMember.email === 'glamflow@qutub.com') {
      toast({
        variant: 'destructive',
        title: 'Action Forbidden',
        description: 'The owner account cannot be deleted.',
      });
      return;
    }
    setSelectedStaff(staffMember);
    setIsDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (selectedStaff && firestore) {
      const batch = writeBatch(firestore);
      
      const staffRef = doc(firestore, 'staff', selectedStaff.id);
      batch.delete(staffRef);

      const userRef = doc(firestore, 'users', selectedStaff.id);
      batch.delete(userRef);

      try {
        await batch.commit();
        toast({
          title: 'Staff Member Deleted',
          description: `"${selectedStaff.firstName} ${selectedStaff.lastName}" has been removed from the team.`,
        });
      } catch (error: any) {
         toast({
          variant: 'destructive',
          title: 'Error Deleting Staff',
          description: error.message || 'There was a problem deleting the staff member and associated user.',
        });
      }
    }
    setIsDeleteConfirmOpen(false);
    setSelectedStaff(null);
  };

  const handleSave = async (formData: Omit<Staff, 'id' | 'attendance' | 'name'>, password?: string) => {
    if (firestore && auth) {
      const completeName = `${formData.firstName} ${formData.lastName}`;

      if (selectedStaff) {
        const staffRef = doc(firestore, 'staff', selectedStaff.id);
        const updatedData = {
          ...formData,
          name: completeName,
        };
        updateDocumentNonBlocking(staffRef, updatedData);
        toast({
          title: 'Staff Member Updated',
          description: 'The staff member\'s details have been saved.',
        });
      } else {
        if (!password) {
             toast({
                variant: 'destructive',
                title: 'Password Required',
                description: 'A password is required for new staff members.',
            });
            return;
        }

        try {
            // Can't create user with the main auth instance if we're already logged in.
            // A secondary app/auth instance would be needed for a robust "admin creates user" flow.
            // For this implementation, we will log a warning and create the user documents,
            // but the user will not be able to log in until created in the Firebase Console.
             toast({
              title: 'Manual Action Required',
              description: 'Please create this user in the Firebase Authentication console.',
            });

            const newUserId = doc(collection(firestore, 'new_id')).id;
            
            const staffDocRef = doc(firestore, 'staff', newUserId);
            const userDocRef = doc(firestore, 'users', newUserId);

            const newStaffMember: Staff = {
              ...formData,
              id: newUserId,
              name: completeName,
              attendance: [],
              avatarUrl: formData.avatarUrl || `https://picsum.photos/seed/${formData.email}/100/100`,
            };
            
             const newUser: User = {
                id: newUserId,
                email: formData.email,
                role: 'admin', // New staff are admins
                createdAt: new Date().toISOString(),
                name: completeName,
                firstName: formData.firstName,
                lastName: formData.lastName,
            };

            const batch = writeBatch(firestore);
            batch.set(staffDocRef, newStaffMember);
            batch.set(userDocRef, newUser);
            await batch.commit();

            toast({
              title: 'Staff Member Added',
              description: 'The new staff member has been added to Firestore.',
            });

        } catch (error: any) {
            console.error("Error creating new staff:", error);
            toast({
                variant: 'destructive',
                title: 'Error Creating Staff',
                description: error.message || 'There was a problem creating the staff member.',
            });
        }
      }
    }
    setIsFormOpen(false);
    setSelectedStaff(null);
  };

  const handleAttendanceChange = (staffMember: Staff, isPresent: boolean) => {
    if (firestore && isTrackingActive) {
      const staffRef = doc(firestore, 'staff', staffMember.id);
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      const newStatus = isPresent ? 'present' : 'absent';
      
      const attendanceHistory = Array.isArray(staffMember.attendance) ? staffMember.attendance : [];

      const updatedAttendance = attendanceHistory.filter(
        (record) => record.date !== today
      );

      updatedAttendance.unshift({ date: today, status: newStatus });
      
      updatedAttendance.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      updateDocumentNonBlocking(staffRef, { attendance: updatedAttendance });
      toast({
        title: 'Attendance Updated',
        description: `${staffMember.name} is now marked as ${newStatus}.`,
      });
    }
  };
  
  const getTodaysStatus = (attendance: AttendanceRecord[] | undefined): 'present' | 'absent' => {
      const today = new Date().toISOString().split('T')[0];
      const safeAttendance = Array.isArray(attendance) ? attendance : [];
      const todayRecord = safeAttendance.find(record => record.date === today);
      return todayRecord?.status || 'absent';
  }


  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-headline tracking-tight">
          Staff Management
        </h1>
        <Button onClick={handleAddNew} className="bg-accent text-accent-foreground hover:bg-accent/90">
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Staff
        </Button>
      </div>

      <div className="grid gap-4 md:gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {isLoading &&
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="shadow-md animate-pulse">
              <CardHeader className="flex flex-row items-center gap-4">
                <Avatar className="h-16 w-16 bg-muted rounded-full"></Avatar>
                <div className="grid gap-2 flex-1">
                  <div className="h-5 w-3/4 bg-muted rounded-md"></div>
                  <div className="h-4 w-1/2 bg-muted rounded-md"></div>
                </div>
              </CardHeader>
              <CardFooter>
                <div className="h-6 w-16 bg-muted rounded-full"></div>
              </CardFooter>
            </Card>
          ))}

        {staff?.map((staffMember) => {
           const attendanceHistory = Array.isArray(staffMember.attendance) ? staffMember.attendance : [];
           const todaysStatus = getTodaysStatus(attendanceHistory);
           const totalDaysPresent = attendanceHistory.filter(a => a.status === 'present').length;
           const isSelf = currentUser?.uid === staffMember.id;
           const isOwner = staffMember.email === 'glamflow@qutub.com';

           return (
            <Card key={staffMember.id} className="shadow-md flex flex-col">
              <CardHeader className="flex flex-row items-center gap-4">
                <Avatar className="h-16 w-16 border-2 border-accent">
                  <AvatarImage src={staffMember.avatarUrl} alt={staffMember.name} />
                  <AvatarFallback>{staffMember.name?.charAt(0) || 'S'}</AvatarFallback>
                </Avatar>
                <div className="grid gap-1">
                  <CardTitle className="font-headline text-xl">{staffMember.name}</CardTitle>
                  <CardDescription>{staffMember.role}</CardDescription>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="ml-auto">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleEdit(staffMember)}>
                      <Pencil className="mr-2 h-4 w-4" />
                      <span>Edit</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => handleDelete(staffMember)}
                      disabled={isOwner}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      <span>Delete</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>
              <CardContent className="flex-grow">
                 <Collapsible>
                    <CollapsibleTrigger asChild>
                       <Button variant="link" className="p-0 text-sm font-normal text-muted-foreground hover:text-accent">
                         <CalendarDays className="mr-2 h-4 w-4"/>
                         {totalDaysPresent} days present
                       </Button>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <ScrollArea className="h-24 mt-2 rounded-md border p-2">
                        <div className="space-y-1">
                           {attendanceHistory.length > 0 ? attendanceHistory.map(record => (
                             <div key={record.date} className="flex justify-between items-center text-sm">
                               <span>{format(new Date(record.date), 'PPP')}</span>
                               <Badge variant={record.status === 'present' ? 'default' : 'outline'} className={record.status === 'present' ? 'bg-accent text-accent-foreground' : ''}>
                                 {record.status}
                               </Badge>
                             </div>
                           )) : (
                            <p className="text-sm text-muted-foreground text-center py-4">No attendance history.</p>
                           )}
                        </div>
                      </ScrollArea>
                    </CollapsibleContent>
                  </Collapsible>
              </CardContent>
              <CardFooter className="flex justify-between items-center border-t pt-4">
                <Badge variant={todaysStatus === 'present' ? 'default' : 'outline'} className={todaysStatus === 'present' ? 'bg-accent border-accent text-accent-foreground' : 'border-muted-foreground/50 text-muted-foreground'}>
                  {isTrackingActive ? (todaysStatus === 'present' ? 'Present Today' : 'Absent Today') : 'Off Hours'}
                </Badge>
                 <div className="flex items-center space-x-2">
                    <Label htmlFor={`attendance-switch-${staffMember.id}`} className="text-sm font-normal">
                      Present
                    </Label>
                    <Switch
                      id={`attendance-switch-${staffMember.id}`}
                      checked={todaysStatus === 'present'}
                      onCheckedChange={(checked) => handleAttendanceChange(staffMember, checked)}
                      disabled={isSelf || !isTrackingActive}
                    />
                  </div>
              </CardFooter>
            </Card>
           )
        })}
      </div>

      {isFormOpen && (
        <StaffFormDialog
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSave={handleSave}
          staff={selectedStaff}
          roles={roles}
        />
      )}

      <AlertDialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete "{selectedStaff?.name}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">Continue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

interface StaffFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (formData: Omit<Staff, 'id' | 'attendance' | 'name'>, password?: string) => void;
  staff: Staff | null;
  roles: Staff['role'][];
}

function StaffFormDialog({ isOpen, onClose, onSave, staff, roles }: StaffFormDialogProps) {
  const [formData, setFormData] = useState({
    firstName: staff?.firstName || '',
    lastName: staff?.lastName || '',
    email: staff?.email || '',
    role: staff?.role || 'Stylist',
    avatarUrl: staff?.avatarUrl || '',
    serviceIds: staff?.serviceIds || [],
    contactNumber: staff?.contactNumber || '',
    status: staff?.status || 'approved',
  });
  const [password, setPassword] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };
  
  const handleRoleChange = (value: Staff['role']) => {
    setFormData(prev => ({...prev, role: value}));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData, password);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="font-headline">
              {staff ? 'Edit Staff Member' : 'Add New Staff Member'}
            </DialogTitle>
            <DialogDescription>
              Fill in the details for the staff member. A user account will be created.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input id="firstName" value={formData.firstName} onChange={handleChange} required/>
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input id="lastName" value={formData.lastName} onChange={handleChange} required/>
                </div>
            </div>
            <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={formData.email} onChange={handleChange} required placeholder="for-staff-login@example.com" disabled={!!staff}/>
            </div>
            {!staff && (
                <div className="grid gap-2">
                    <Label htmlFor="password">Password</Label>
                    <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
            )}
            <div className="grid gap-2">
              <Label htmlFor="role">Role</Label>
              <Select onValueChange={handleRoleChange} value={formData.role}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
             <div className="grid gap-2">
              <Label htmlFor="avatarUrl">Avatar URL</Label>
              <Input
                id="avatarUrl"
                value={formData.avatarUrl}
                onChange={handleChange}
                placeholder="https://..."
              />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="contactNumber">Contact Number</Label>
                <Input id="contactNumber" value={formData.contactNumber} onChange={handleChange} />
            </div>
             <div className="grid gap-2">
                <Label htmlFor="status">Status</Label>
                <Select onValueChange={(v) => setFormData(p => ({...p, status: v as Staff['status']}))} value={formData.status}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="bg-accent text-accent-foreground hover:bg-accent/90">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
