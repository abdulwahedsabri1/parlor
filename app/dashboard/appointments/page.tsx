
'use client';

import { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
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
import {
  MoreHorizontal,
  PlusCircle,
  Trash2,
  Pencil,
  CalendarIcon,
  CheckCircle,
  Eye,
  Check,
} from 'lucide-react';
import {
  useCollection,
  useFirestore,
  useMemoFirebase,
} from '@/firebase';
import type { Appointment, Service, Staff } from '@/lib/types';
import { collection, doc, query, where } from 'firebase/firestore';
import {
  addDocumentNonBlocking,
  deleteDocumentNonBlocking,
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
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format, parseISO, isToday } from 'date-fns';
import { cn } from '@/lib/utils';
import { Textarea } from '@/components/ui/textarea';
import Link from 'next/link';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';


type StatusVariant = 'default' | 'secondary' | 'destructive' | 'outline';

const statusMap: Record<Appointment['status'], { variant: StatusVariant, text: string }> = {
  confirmed: { variant: 'default', text: 'Confirmed' },
  pending: { variant: 'secondary', text: 'Pending' },
  cancelled: { variant: 'destructive', text: 'Cancelled' },
  completed: { variant: 'outline', text: 'Completed' },
};


export default function AppointmentsPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  
  // Data fetching - only show active appointments
  const appointmentsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'appointments'), where('status', 'in', ['pending', 'confirmed'])) : null, [firestore]);
  const staffQuery = useMemoFirebase(() => firestore ? collection(firestore, 'staff') : null, [firestore]);
  const servicesQuery = useMemoFirebase(() => firestore ? collection(firestore, 'services') : null, [firestore]);
  
  const { data: appointments, isLoading: isLoadingAppointments } = useCollection<Appointment>(appointmentsQuery);
  const { data: staffList, isLoading: isLoadingStaff } = useCollection<Staff>(staffQuery);
  const { data: serviceList, isLoading: isLoadingServices } = useCollection<Service>(servicesQuery);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isCompleteConfirmOpen, setIsCompleteConfirmOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [isReadOnly, setIsReadOnly] = useState(false);
  
  const sortedAppointments = useMemo(() => {
    if (!appointments) return [];
    // Sort by nearest date and time (ascending)
    return [...appointments].sort((a, b) => new Date(a.appointmentDateTime).getTime() - new Date(b.appointmentDateTime).getTime());
  }, [appointments]);

  const handleAddNew = () => {
    setSelectedAppointment(null);
    setIsReadOnly(false);
    setIsFormOpen(true);
  };

  const handleEdit = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setIsReadOnly(false);
    setIsFormOpen(true);
  };

  const handleSeeDetails = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setIsReadOnly(true);
    setIsFormOpen(true);
  };

  const handleDelete = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setIsDeleteConfirmOpen(true);
  };
  
  const handleStatusChange = (appointment: Appointment, status: Appointment['status']) => {
    if (!firestore || appointment.status === 'completed') return;

    if (status === 'completed') {
      setSelectedAppointment(appointment);
      setIsCompleteConfirmOpen(true);
    } else {
      const appointmentRef = doc(firestore, 'appointments', appointment.id);
      updateDocumentNonBlocking(appointmentRef, { status });
      if (status === 'confirmed') {
        toast({
          title: 'Appointment Confirmed!',
          description: `The booking for ${appointment.customerName} is now confirmed.`,
        });
      } else {
        toast({
          title: 'Status Updated',
          description: `Appointment for ${appointment.customerName} is now ${status}.`,
        });
      }
    }
  };
  
  const confirmComplete = (paymentMethod: Appointment['paymentMethod']) => {
    if (selectedAppointment && firestore) {
      const appointmentRef = doc(firestore, 'appointments', selectedAppointment.id);
      updateDocumentNonBlocking(appointmentRef, { status: 'completed', paymentMethod: paymentMethod });
       toast({
        title: 'Appointment Completed',
        description: `The appointment for "${selectedAppointment.customerName}" has been marked as completed.`,
      });
    }
    setIsCompleteConfirmOpen(false);
    setSelectedAppointment(null);
  }

  const confirmDelete = () => {
    if (selectedAppointment && firestore) {
      const appointmentRef = doc(firestore, 'appointments', selectedAppointment.id);
      deleteDocumentNonBlocking(appointmentRef);
      toast({
        title: 'Appointment Deleted',
        description: `The appointment has been removed.`,
      });
    }
    setIsDeleteConfirmOpen(false);
    setSelectedAppointment(null);
  };
  
  const handleSave = (formData: Omit<Appointment, 'id'>, originalAppointment: Appointment | null) => {
    if (firestore) {
      if (originalAppointment) {
        // Update existing appointment
        const appointmentRef = doc(firestore, 'appointments', originalAppointment.id);
        updateDocumentNonBlocking(appointmentRef, formData);
        toast({
          title: 'Appointment Updated',
          description: 'The appointment details have been saved.',
        });
      } else {
        // Add new appointment with 'dashboard' source
        addDocumentNonBlocking(collection(firestore, 'appointments'), {...formData, source: 'dashboard'});
        toast({
          title: 'Appointment Added',
          description: 'The new appointment has been successfully booked.',
        });
      }
    }
    setIsFormOpen(false);
    setSelectedAppointment(null);
  };

  const getStatusOptions = (currentStatus: Appointment['status']) => {
    const options: Partial<typeof statusMap> = {};
    if (currentStatus === 'confirmed') {
        options.completed = { text: 'Completed', variant: 'outline'};
        options.cancelled = { text: 'Cancelled', variant: 'destructive' };
    } else if (currentStatus === 'pending') {
        options.confirmed = { text: 'Confirmed', variant: 'default'};
        options.cancelled = { text: 'Cancelled', variant: 'destructive'};
    }
    return options;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold font-headline tracking-tight">
          Appointments
        </h1>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
           <Button asChild variant="outline" className="text-accent-foreground bg-accent hover:bg-accent/90 shadow-sm transition-transform hover:scale-105">
            <Link href="/dashboard/appointments/completed">
              <CheckCircle className="mr-2 h-4 w-4" />
              Completed Appointments
            </Link>
          </Button>
          <Button onClick={handleAddNew} disabled={isLoadingStaff || isLoadingServices} className="bg-accent text-accent-foreground hover:bg-accent/90 shadow-sm transition-transform hover:scale-105">
            <PlusCircle className="mr-2 h-4 w-4" />
            New Appointment
          </Button>
        </div>
      </div>
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="font-headline">Manage Bookings</CardTitle>
          <CardDescription>
            View, edit, and manage all your salon appointments here. Completed appointments are in a separate view.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="w-full whitespace-nowrap">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Staff</TableHead>
                  <TableHead>Date & Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoadingAppointments ? (
                   <TableRow>
                    <TableCell colSpan={7} className="text-center">
                      Loading appointments...
                    </TableCell>
                  </TableRow>
                ) : sortedAppointments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center">
                      No active appointments.
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedAppointments.map((appt) => {
                    const service = serviceList?.find(s => s.id === appt.serviceId);
                    const staff = staffList?.find(s => s.id === appt.staffId);
                    const isAppointmentToday = isToday(parseISO(appt.appointmentDateTime));
                    const isCompleted = appt.status === 'completed';
                    
                    return (
                    <TableRow key={appt.id} className={cn(isAppointmentToday && 'bg-accent/10', isCompleted && 'bg-muted/50 text-muted-foreground')}>
                      <TableCell className="font-medium">{appt.customerName}</TableCell>
                      <TableCell>{appt.customerPhone}</TableCell>
                      <TableCell>{service?.name || 'N/A'}</TableCell>
                      <TableCell>{staff?.name || 'N/A'}</TableCell>
                      <TableCell>
                        {format(parseISO(appt.appointmentDateTime), 'PPP p')}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusMap[appt.status]?.variant || 'secondary'}>
                          {statusMap[appt.status]?.text || appt.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                         <div className="flex justify-end items-center gap-2">
                           {appt.status === 'pending' && (
                             <Button onClick={() => handleStatusChange(appt, 'confirmed')} size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90">
                               <Check className="mr-1 h-4 w-4" />
                               Confirm
                             </Button>
                           )}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0" disabled={isCompleted}>
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                               <DropdownMenuItem onClick={() => handleSeeDetails(appt)}>
                                 <Eye className="mr-2 h-4 w-4" />
                                 <span>See Details</span>
                               </DropdownMenuItem>
                              {appt.source !== 'website' && (
                                  <DropdownMenuItem onClick={() => handleEdit(appt)}>
                                      <Pencil className="mr-2 h-4 w-4" />
                                      <span>Edit</span>
                                  </DropdownMenuItem>
                              )}
                               <DropdownMenuSeparator />
                               <DropdownMenuSub>
                                <DropdownMenuSubTrigger>
                                  Update Status
                                </DropdownMenuSubTrigger>
                                <DropdownMenuSubContent>
                                  {Object.entries(getStatusOptions(appt.status)).map(([statusKey, {text}]) => (
                                    <DropdownMenuItem 
                                      key={statusKey} 
                                      onClick={() => handleStatusChange(appt, statusKey as Appointment['status'])}
                                      disabled={appt.status === statusKey}
                                    >
                                      {text}
                                    </DropdownMenuItem>
                                  ))}
                                </DropdownMenuSubContent>
                              </DropdownMenuSub>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => handleDelete(appt)} className="text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" />
                                <span>Delete</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                         </div>
                      </TableCell>
                    </TableRow>
                  )})
                )}
              </TableBody>
            </Table>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </CardContent>
      </Card>

      {isFormOpen && (
        <AppointmentFormDialog
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSave={handleSave}
          appointment={selectedAppointment}
          staffList={staffList || []}
          serviceList={serviceList || []}
          isReadOnly={isReadOnly}
        />
      )}

      <AlertDialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the appointment for "{selectedAppointment?.customerName}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Continue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      <CompleteAppointmentDialog 
        isOpen={isCompleteConfirmOpen}
        onOpenChange={setIsCompleteConfirmOpen}
        onConfirm={confirmComplete}
        appointment={selectedAppointment}
      />
    </div>
  );
}

// --- Dialog Component ---
interface AppointmentFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (formData: Omit<Appointment, 'id'>, originalAppointment: Appointment | null) => void;
  appointment: Appointment | null;
  staffList: Staff[];
  serviceList: Service[];
  isReadOnly: boolean;
}

function AppointmentFormDialog({
  isOpen,
  onClose,
  onSave,
  appointment,
  staffList,
  serviceList,
  isReadOnly,
}: AppointmentFormDialogProps) {
  const [formData, setFormData] = useState({
    customerName: appointment?.customerName || '',
    customerPhone: appointment?.customerPhone || '',
    customerEmail: appointment?.customerEmail || '',
    serviceId: appointment?.serviceId || '',
    staffId: appointment?.staffId || '',
    appointmentDateTime: appointment ? parseISO(appointment.appointmentDateTime) : new Date(),
    status: appointment?.status || 'pending',
    notes: appointment?.notes || '',
    source: appointment?.source || 'dashboard'
  });

  const handleDateChange = (date: Date | undefined) => {
    if (date) {
      // Preserve the time, only change the date
      const newDateTime = new Date(formData.appointmentDateTime);
      newDateTime.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
      setFormData(prev => ({ ...prev, appointmentDateTime: newDateTime }));
    }
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const [hours, minutes] = e.target.value.split(':').map(Number);
    const newDateTime = new Date(formData.appointmentDateTime);
    newDateTime.setHours(hours, minutes);
    setFormData(prev => ({...prev, appointmentDateTime: newDateTime}));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) {
        onClose();
        return;
    }
    const finalFormData = {
        ...formData,
        appointmentDateTime: formData.appointmentDateTime.toISOString()
    };
    onSave(finalFormData, appointment);
  };
  
  useEffect(() => {
    if (appointment) {
        setFormData({
            customerName: appointment.customerName,
            customerPhone: appointment.customerPhone,
            customerEmail: appointment.customerEmail,
            serviceId: appointment.serviceId,
            staffId: appointment.staffId,
            appointmentDateTime: parseISO(appointment.appointmentDateTime),
            status: appointment.status,
            notes: appointment.notes || '',
            source: appointment.source || 'dashboard',
        });
    } else {
        // Reset form for new appointment
        setFormData({
            customerName: '',
            customerPhone: '',
            customerEmail: '',
            serviceId: '',
            staffId: '',
            appointmentDateTime: new Date(),
            status: 'pending',
            notes: '',
            source: 'dashboard',
        });
    }
  }, [appointment, isOpen]);

  const dialogTitle = isReadOnly ? 'Appointment Details' : appointment ? 'Edit Appointment' : 'New Appointment';

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="font-headline">
              {dialogTitle}
            </DialogTitle>
            <DialogDescription>
              {isReadOnly ? 'Viewing appointment details.' : 'Fill in the details for the booking.'}
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[70vh] overflow-y-auto pr-4">
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="customerName">Client Name</Label>
                <Input id="customerName" value={formData.customerName} onChange={(e) => setFormData(prev => ({ ...prev, customerName: e.target.value }))} required disabled={isReadOnly} />
              </div>
               <div className="grid gap-2">
                <Label htmlFor="customerPhone">Client Phone</Label>
                <Input id="customerPhone" type="tel" value={formData.customerPhone} onChange={(e) => setFormData(prev => ({ ...prev, customerPhone: e.target.value }))} required disabled={isReadOnly} />
              </div>
               <div className="grid gap-2">
                <Label htmlFor="customerEmail">Client Email</Label>
                <Input id="customerEmail" type="email" value={formData.customerEmail} onChange={(e) => setFormData(prev => ({ ...prev, customerEmail: e.target.value }))} required disabled={isReadOnly} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="grid gap-2">
                    <Label htmlFor="date">Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant={"outline"}
                          className={cn("justify-start text-left font-normal", !formData.appointmentDateTime && "text-muted-foreground")}
                          disabled={isReadOnly}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {formData.appointmentDateTime ? format(formData.appointmentDateTime, "PPP") : <span>Pick a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar mode="single" selected={formData.appointmentDateTime} onSelect={handleDateChange} initialFocus disabled={isReadOnly} />
                      </PopoverContent>
                    </Popover>
                  </div>
                   <div className="grid gap-2">
                      <Label htmlFor="time">Time</Label>
                      <Input id="time" type="time" value={format(formData.appointmentDateTime, 'HH:mm')} onChange={handleTimeChange} disabled={isReadOnly} />
                  </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="serviceId">Service</Label>
                <Select value={formData.serviceId} onValueChange={(value) => setFormData(prev => ({ ...prev, serviceId: value }))} required disabled={isReadOnly}>
                  <SelectTrigger><SelectValue placeholder="Select a service" /></SelectTrigger>
                  <SelectContent>
                    {serviceList.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
               <div className="grid gap-2">
                <Label htmlFor="staffId">Staff Member</Label>
                <Select value={formData.staffId} onValueChange={(value) => setFormData(prev => ({ ...prev, staffId: value }))} required disabled={isReadOnly}>
                  <SelectTrigger><SelectValue placeholder="Select a staff member" /></SelectTrigger>
                  <SelectContent>
                    {staffList.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value: Appointment['status']) => setFormData(prev => ({ ...prev, status: value }))} disabled={isReadOnly}>
                  <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(statusMap).map(([key, {text}]) => <SelectItem key={key} value={key}>{text}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea id="notes" value={formData.notes} onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))} placeholder="Any notes for this appointment..." disabled={isReadOnly}/>
              </div>
            </div>
          </ScrollArea>
          <DialogFooter>
            {isReadOnly ? (
                 <Button type="button" variant="outline" onClick={onClose}>Close</Button>
            ) : (
                <>
                <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                <Button type="submit" className="bg-accent text-accent-foreground hover:bg-accent/90">Save Appointment</Button>
                </>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}


// --- Complete Appointment Dialog ---
interface CompleteAppointmentDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onConfirm: (paymentMethod: Appointment['paymentMethod']) => void;
  appointment: Appointment | null;
}

function CompleteAppointmentDialog({isOpen, onOpenChange, onConfirm, appointment}: CompleteAppointmentDialogProps) {
    const [paymentMethod, setPaymentMethod] = useState<Appointment['paymentMethod']>('Card');
    
    const handleConfirm = () => {
        onConfirm(paymentMethod);
    }
    
    return (
        <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
            <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Complete Appointment</AlertDialogTitle>
                <AlertDialogDescription>
                Select a payment method to mark this appointment for "{appointment?.customerName}" as completed.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="py-4">
                <Label htmlFor="payment-method">Payment Method</Label>
                <Select value={paymentMethod} onValueChange={(value: Appointment['paymentMethod']) => setPaymentMethod(value)}>
                    <SelectTrigger id="payment-method">
                        <SelectValue placeholder="Select a payment method" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Card">Card</SelectItem>
                        <SelectItem value="Cash">Cash</SelectItem>
                        <SelectItem value="Online">Online</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleConfirm} className="bg-accent text-accent-foreground hover:bg-accent/90">Mark as Completed</AlertDialogAction>
            </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
