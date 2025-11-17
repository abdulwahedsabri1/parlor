
'use client';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { useCollection, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Service, Staff } from '@/lib/types';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export default function BookingPage() {
  const firestore = useFirestore();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();

  const servicesCollection = useMemoFirebase(() => firestore ? collection(firestore, 'services') : null, [firestore]);
  const staffCollection = useMemoFirebase(() => firestore ? collection(firestore, 'staff') : null, [firestore]);
  
  const { data: services, isLoading: isLoadingServices } = useCollection<Service>(servicesCollection);
  const { data: staff, isLoading: isLoadingStaff } = useCollection<Staff>(staffCollection);

  const [formData, setFormData] = useState<{
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    serviceId: string;
    staffId: string;
    appointmentDateTime: Date | null;
  }>({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    serviceId: '',
    staffId: '',
    appointmentDateTime: null,
  });
  
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    // This runs only on the client, after hydration, to prevent mismatch
    setFormData(prev => ({...prev, appointmentDateTime: new Date() }));

    const serviceId = searchParams.get('serviceId');
    if (serviceId) {
      setFormData(prev => ({ ...prev, serviceId }));
    }

    if (user) {
        setFormData(prev => ({
            ...prev,
            customerName: user.displayName || '',
            customerEmail: user.email || '',
        }));
    }
  }, [searchParams, user]);

  const handleDateChange = (date: Date | undefined) => {
    if (date) {
      const currentDateTime = formData.appointmentDateTime || new Date();
      const newDateTime = new Date(currentDateTime);
      newDateTime.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
      setFormData(prev => ({ ...prev, appointmentDateTime: newDateTime }));
    }
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!formData.appointmentDateTime) return;
    const [hours, minutes] = e.target.value.split(':').map(Number);
    const newDateTime = new Date(formData.appointmentDateTime);
    newDateTime.setHours(hours, minutes);
    setFormData(prev => ({...prev, appointmentDateTime: newDateTime}));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !formData.appointmentDateTime) {
      toast({ variant: 'destructive', title: 'Error', description: 'Database not connected or date not set.' });
      return;
    }
    
    if (!user) {
        toast({
            variant: 'destructive',
            title: 'Please Log In',
            description: 'You must be logged in to book an appointment.',
        });
        return;
    }
    
    addDocumentNonBlocking(collection(firestore, 'appointments'), {
      ...formData,
      userId: user.uid,
      appointmentDateTime: formData.appointmentDateTime.toISOString(),
      status: 'pending',
      notes: 'New online booking.',
      source: 'website',
    });
    
    setIsSubmitted(true);
    toast({
      title: 'Booking Request Sent!',
      description: "We've received your request and will confirm shortly.",
    });
  };

  if (isUserLoading) {
    return <div className="container mx-auto py-16 px-4 text-center">Loading...</div>;
  }
  
  if (!user) {
    return (
        <div className="container mx-auto py-16 px-4 sm:px-6 lg:px-8 text-center flex items-center justify-center min-h-[60vh]">
            <Card className="max-w-lg mx-auto shadow-xl">
                <CardHeader>
                    <CardTitle className="font-headline text-3xl text-accent">Please Sign In</CardTitle>
                </CardHeader>
                <CardContent>
                    <CardDescription className="text-lg">
                        You need to have an account to book an appointment. Please sign in or create an account.
                    </CardDescription>
                     <div className="flex gap-4 justify-center mt-6">
                        <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
                            <Link href="/login">Log In</Link>
                        </Button>
                         <Button asChild variant="outline">
                            <Link href="/signup">Sign Up</Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
  }

  if (isSubmitted) {
    return (
      <div className="container mx-auto py-16 px-4 sm:px-6 lg:px-8 text-center flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-lg mx-auto shadow-xl">
          <CardHeader>
            <CardTitle className="font-headline text-3xl text-accent">Thank You!</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription className="text-lg">
              Your appointment request has been sent successfully. We will contact you shortly to confirm the details.
            </CardDescription>
            <Button asChild className="mt-6 bg-accent text-accent-foreground hover:bg-accent/90">
              <a href="/">Back to Home</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-16 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-headline text-foreground tracking-tight">Book Your Appointment</h1>
        <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
          We can't wait to pamper you. Fill out the form below to schedule your visit.
        </p>
      </div>
      <Card className="max-w-2xl mx-auto shadow-lg">
        <CardContent className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="grid gap-2">
                <Label htmlFor="customerName">Full Name</Label>
                <Input id="customerName" required value={formData.customerName} onChange={e => setFormData(p => ({...p, customerName: e.target.value}))} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="customerPhone">Phone Number</Label>
                <Input id="customerPhone" type="tel" required value={formData.customerPhone} onChange={e => setFormData(p => ({...p, customerPhone: e.target.value}))} />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="customerEmail">Email Address</Label>
              <Input id="customerEmail" type="email" required value={formData.customerEmail} onChange={e => setFormData(p => ({...p, customerEmail: e.target.value}))} disabled />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="grid gap-2">
                <Label htmlFor="serviceId">Service</Label>
                <Select required value={formData.serviceId} onValueChange={value => setFormData(p => ({...p, serviceId: value}))}>
                  <SelectTrigger><SelectValue placeholder={isLoadingServices ? "Loading..." : "Select a service"} /></SelectTrigger>
                  <SelectContent>
                    {services?.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="staffId">Staff Preference</Label>
                <Select required value={formData.staffId} onValueChange={value => setFormData(p => ({...p, staffId: value}))}>
                  <SelectTrigger><SelectValue placeholder={isLoadingStaff ? "Loading..." : "Select a staff member"} /></SelectTrigger>
                  <SelectContent>
                     {staff?.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="grid gap-2">
                <Label htmlFor="date">Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal" disabled={!formData.appointmentDateTime}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.appointmentDateTime ? format(formData.appointmentDateTime, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={formData.appointmentDateTime || undefined} onSelect={handleDateChange} initialFocus /></PopoverContent>
                </Popover>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="time">Time</Label>
                <Input id="time" type="time" value={formData.appointmentDateTime ? format(formData.appointmentDateTime, 'HH:mm') : ''} onChange={handleTimeChange} disabled={!formData.appointmentDateTime} />
              </div>
            </div>
            <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={isLoadingServices || isLoadingStaff || isUserLoading}>
              Request Booking
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
