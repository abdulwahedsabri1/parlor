
'use client';

import { useMemo } from 'react';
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
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import type { Appointment, Service, Staff } from '@/lib/types';
import { collection, query, where } from 'firebase/firestore';
import { format, parseISO } from 'date-fns';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

const paymentMethodVariant: Record<NonNullable<Appointment['paymentMethod']>, string> = {
    'Card': 'bg-blue-100 text-blue-800 border-blue-200',
    'Cash': 'bg-green-100 text-green-800 border-green-200',
    'Online': 'bg-purple-100 text-purple-800 border-purple-200',
    'Other': 'bg-gray-100 text-gray-800 border-gray-200',
}

export default function CompletedAppointmentsPage() {
  const firestore = useFirestore();

  // Data fetching
  const appointmentsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'appointments'), where('status', '==', 'completed')) : null, [firestore]);
  const staffQuery = useMemoFirebase(() => firestore ? collection(firestore, 'staff') : null, [firestore]);
  const servicesQuery = useMemoFirebase(() => firestore ? collection(firestore, 'services') : null, [firestore]);

  const { data: appointments, isLoading: isLoadingAppointments } = useCollection<Appointment>(appointmentsQuery);
  const { data: staffList, isLoading: isLoadingStaff } = useCollection<Staff>(staffQuery);
  const { data: serviceList, isLoading: isLoadingServices } = useCollection<Service>(servicesQuery);

  const sortedAppointments = useMemo(() => {
    if (!appointments) return [];
    return [...appointments].sort((a, b) => new Date(b.appointmentDateTime).getTime() - new Date(a.appointmentDateTime).getTime());
  }, [appointments]);

  const isLoading = isLoadingAppointments || isLoadingStaff || isLoadingServices;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold font-headline tracking-tight">
          Completed Appointments
        </h1>
        <Button asChild variant="outline">
          <Link href="/dashboard/appointments">Back to Active Appointments</Link>
        </Button>
      </div>
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="font-headline">Booking History</CardTitle>
          <CardDescription>
            A log of all completed appointments and their payment details.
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
                  <TableHead>Payment</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Completed Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center">
                      Loading completed appointments...
                    </TableCell>
                  </TableRow>
                ) : sortedAppointments.length === 0 ? (
                   <TableRow>
                    <TableCell colSpan={7} className="text-center">
                      No appointments have been completed yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedAppointments.map((appt) => {
                    const service = serviceList?.find(s => s.id === appt.serviceId);
                    const staff = staffList?.find(s => s.id === appt.staffId);
                    
                    return (
                      <TableRow key={appt.id}>
                        <TableCell className="font-medium">{appt.customerName}</TableCell>
                        <TableCell>{appt.customerPhone}</TableCell>
                        <TableCell>{service?.name || 'N/A'}</TableCell>
                        <TableCell>{staff?.name || 'N/A'}</TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={cn(appt.paymentMethod ? paymentMethodVariant[appt.paymentMethod] : '')}
                          >
                            {appt.paymentMethod || 'N/A'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium text-accent">₹{service?.price.toFixed(2) || '0.00'}</TableCell>
                        <TableCell className="text-right">
                          {format(parseISO(appt.appointmentDateTime), 'PPP p')}
                        </TableCell>
                      </TableRow>
                    );
                  })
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
