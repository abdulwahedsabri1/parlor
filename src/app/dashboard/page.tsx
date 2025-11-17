'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Wallet, Calendar, Users, Scissors, IndianRupee, CheckCircle } from 'lucide-react';
import { RevenueChart } from '@/components/dashboard/RevenueChart';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Appointment, Staff, Revenue as RevenueType, Service } from '@/lib/types';
import { useMemo } from 'react';
import { startOfWeek, endOfWeek, eachDayOfInterval, getMonth, getYear, format, startOfDay, endOfDay, parseISO, isToday } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';


export default function DashboardPage() {
  const firestore = useFirestore();
  const today = new Date();
  
  // Firestore Queries
  const appointmentsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'appointments') : null, [firestore]);
  const revenueQuery = useMemoFirebase(() => firestore ? collection(firestore, 'revenue') : null, [firestore]);
  const servicesQuery = useMemoFirebase(() => firestore ? collection(firestore, 'services') : null, [firestore]);
  const staffQuery = useMemoFirebase(() => firestore ? collection(firestore, 'staff') : null, [firestore]);

  // Data Hooks
  const { data: appointments, isLoading: isLoadingAppointments } = useCollection<Appointment>(appointmentsQuery);
  const { data: revenueDocs, isLoading: isLoadingRevenue } = useCollection<RevenueType>(revenueQuery);
  const { data: services, isLoading: isLoadingServices } = useCollection<Service>(servicesQuery);
  const { data: staff, isLoading: isLoadingStaff } = useCollection<Staff>(staffQuery);

  const {
    totalAppointments,
    totalRevenue,
    totalServices,
    totalStaff,
    weeklyRevenueChartData,
    monthlyRevenueChartData,
    presentStaffCount,
    todaysCompletedRevenue,
    todaysCompletedCount,
  } = useMemo(() => {
    // Totals
    const totalAppointments = appointments?.length || 0;
    
    // Calculate total revenue from completed appointments
    const completedAppointmentsRevenue = appointments
      ?.filter(appt => appt.status === 'completed')
      .reduce((total, appt) => {
        const service = services?.find(s => s.id === appt.serviceId);
        return total + (service?.price || 0);
      }, 0) || 0;

    // Calculate total from manual revenue entries
    const manualRevenue = revenueDocs?.reduce((sum, doc) => sum + doc.amount, 0) || 0;
    
    const totalRevenue = completedAppointmentsRevenue + manualRevenue;
    
    const totalServices = services?.length || 0;
    const totalStaff = staff?.length || 0;
    
    // Present staff count
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const presentStaffCount = staff?.filter(s => {
        const attendance = Array.isArray(s.attendance) ? s.attendance : [];
        const todayRecord = attendance.find(a => a.date === todayStr);
        return todayRecord?.status === 'present';
    }).length || 0;
    
    // Today's completed appointments and revenue
    let todaysCompletedRevenue = 0;
    let todaysCompletedCount = 0;
    
    if (appointments && services) {
        const todaysCompletedAppointments = appointments.filter(appt => 
            isToday(parseISO(appt.appointmentDateTime)) && appt.status === 'completed'
        );
        
        todaysCompletedCount = todaysCompletedAppointments.length;
        
        todaysCompletedRevenue = todaysCompletedAppointments.reduce((total, appt) => {
            const service = services.find(s => s.id === appt.serviceId);
            return total + (service?.price || 0);
        }, 0);
    }


    // Chart data calculation
    const now = new Date();
    
    // Weekly Chart Data
    const startOfThisWeek = startOfWeek(now, { weekStartsOn: 1 });
    const endOfThisWeek = endOfWeek(now, { weekStartsOn: 1 });
    const weekDays = eachDayOfInterval({ start: startOfThisWeek, end: endOfThisWeek });
    
    const weeklyRevenueMap = new Map<string, number>();
    weekDays.forEach(day => weeklyRevenueMap.set(format(day, 'yyyy-MM-dd'), 0));
    
    // Add manual revenue to weekly map
    revenueDocs?.forEach(doc => {
      const docDate = parseISO(doc.date);
      if (docDate >= startOfThisWeek && docDate <= endOfThisWeek) {
        const dayKey = format(docDate, 'yyyy-MM-dd');
        weeklyRevenueMap.set(dayKey, (weeklyRevenueMap.get(dayKey) || 0) + doc.amount);
      }
    });

    // Add completed appointment revenue to weekly map
    appointments?.forEach(appt => {
      if (appt.status === 'completed') {
        const apptDate = parseISO(appt.appointmentDateTime);
        if (apptDate >= startOfThisWeek && apptDate <= endOfThisWeek) {
          const service = services?.find(s => s.id === appt.serviceId);
          if (service) {
            const dayKey = format(apptDate, 'yyyy-MM-dd');
            weeklyRevenueMap.set(dayKey, (weeklyRevenueMap.get(dayKey) || 0) + service.price);
          }
        }
      }
    });

    const weeklyRevenueChartData = Array.from(weeklyRevenueMap.entries()).map(([date, total]) => ({
      name: format(parseISO(date), 'EEE'),
      revenue: total,
    }));

    // Monthly Chart Data
    const currentYear = getYear(now);
    const monthlyRevenueMap = new Map<number, number>();
    for (let i = 0; i < 12; i++) {
        monthlyRevenueMap.set(i, 0); // Initialize months 0-11
    }

    // Add manual revenue to monthly map
    revenueDocs?.forEach(doc => {
        const docDate = parseISO(doc.date);
        if (getYear(docDate) === currentYear) {
            const month = getMonth(docDate);
            monthlyRevenueMap.set(month, (monthlyRevenueMap.get(month) || 0) + doc.amount);
        }
    });

    // Add completed appointment revenue to monthly map
    appointments?.forEach(appt => {
      if (appt.status === 'completed') {
        const apptDate = parseISO(appt.appointmentDateTime);
        if (getYear(apptDate) === currentYear) {
          const service = services?.find(s => s.id === appt.serviceId);
          if (service) {
            const month = getMonth(apptDate);
            monthlyRevenueMap.set(month, (monthlyRevenueMap.get(month) || 0) + service.price);
          }
        }
      }
    });

    const processedMonthlyData = Array.from(monthlyRevenueMap.entries()).map(([month, total]) => ({
        name: format(new Date(currentYear, month), 'MMM'),
        month: month,
        revenue: total
    }));
    
    processedMonthlyData.sort((a,b) => a.month! - b.month!);

    const monthlyRevenueChartData = processedMonthlyData.map(({name, revenue}) => ({name, revenue}));


    return {
        totalAppointments,
        totalRevenue,
        totalServices,
        totalStaff,
        weeklyRevenueChartData,
        monthlyRevenueChartData,
        presentStaffCount,
        todaysCompletedRevenue,
        todaysCompletedCount,
    };
  }, [appointments, revenueDocs, services, staff]);
  
  const isLoading = isLoadingAppointments || isLoadingRevenue || isLoadingServices || isLoadingStaff;

  const todaysAppointments = useMemo(() => {
    if (!appointments) return [];
    const todayStart = startOfDay(today);
    const todayEnd = endOfDay(today);
    return appointments.filter(appt => {
        const apptDate = parseISO(appt.appointmentDateTime);
        return apptDate >= todayStart && apptDate <= todayEnd;
    }).sort((a,b) => parseISO(a.appointmentDateTime).getTime() - parseISO(b.appointmentDateTime).getTime());
  }, [appointments]);

  const StatCard = ({ title, value, icon, isLoading, description }: { title: string; value: string | number; icon: React.ReactNode; isLoading: boolean, description?: string }) => (
    <Card className="glassmorphism rounded-2xl shadow-md transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-primary/30">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium font-headline">{title}</CardTitle>
        <div className="text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        {isLoading ? <Skeleton className="h-8 w-32 bg-muted/50 rounded" /> : <div className="text-3xl font-bold gold-gradient-text">{value}</div>}
        {description && <p className="text-xs text-muted-foreground pt-1">{description}</p>}
      </CardContent>
    </Card>
  );

  return (
    <div className="flex flex-col gap-6">
       <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-headline tracking-tight">
          Dashboard Overview
        </h1>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Total Recorded Revenue" value={`₹${totalRevenue.toFixed(2)}`} icon={<Wallet />} isLoading={isLoading} />
        <StatCard title="Today's Revenue" value={`₹${todaysCompletedRevenue.toFixed(2)}`} icon={<IndianRupee />} isLoading={isLoading} description="From completed appointments" />
        <StatCard title="Today's Completed" value={todaysCompletedCount} icon={<CheckCircle />} isLoading={isLoading} description="Appointments" />
        <StatCard title="Today's Total Bookings" value={todaysAppointments.length} icon={<Calendar />} isLoading={isLoading} />
        <StatCard title="Present Staff" value={`${presentStaffCount} / ${totalStaff}`} icon={<Users />} isLoading={isLoading} />
        <StatCard title="Total Services Offered" value={totalServices} icon={<Scissors />} isLoading={isLoading} />
      </div>

        <div className="grid gap-6 md:grid-cols-2">
            <Card className="glassmorphism rounded-2xl shadow-md">
                <CardHeader>
                <CardTitle className="font-headline">Revenue Overview</CardTitle>
                </CardHeader>
                <CardContent className="pl-2">
                <Tabs defaultValue="weekly">
                    <TabsList className="mb-4">
                        <TabsTrigger value="weekly">Weekly</TabsTrigger>
                        <TabsTrigger value="monthly">Monthly</TabsTrigger>
                    </TabsList>
                    <TabsContent value="weekly">
                        {isLoading ? <div className="h-[350px] w-full bg-muted/50 rounded animate-pulse" /> : <RevenueChart data={weeklyRevenueChartData} />}
                    </TabsContent>
                    <TabsContent value="monthly">
                        {isLoading ? <div className="h-[350px] w-full bg-muted/50 rounded animate-pulse" /> : <RevenueChart data={monthlyRevenueChartData} />}
                    </TabsContent>
                </Tabs>
                </CardContent>
            </Card>
            <Card className="glassmorphism rounded-2xl shadow-md">
                <CardHeader>
                    <CardTitle className="font-headline">Today's Schedule</CardTitle>
                    <CardDescription>
                        {todaysAppointments.length} appointments scheduled for today.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="w-full whitespace-nowrap">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Time</TableHead>
                          <TableHead>Client</TableHead>
                          <TableHead>Service</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                          {isLoadingAppointments ? (
                               <TableRow>
                                  <TableCell colSpan={4} className="text-center">Loading schedule...</TableCell>
                               </TableRow>
                          ) : todaysAppointments.length > 0 ? (
                              todaysAppointments.map(appt => {
                                  const service = services?.find(s => s.id === appt.serviceId);
                                  return (
                                      <TableRow key={appt.id}>
                                          <TableCell>{format(parseISO(appt.appointmentDateTime), 'p')}</TableCell>
                                          <TableCell>{appt.customerName}</TableCell>
                                          <TableCell>{service?.name || 'N/A'}</TableCell>
                                          <TableCell><Badge variant={appt.status === 'confirmed' ? 'default' : appt.status === 'completed' ? 'outline' : 'secondary'}>{appt.status}</Badge></TableCell>
                                      </TableRow>
                                  )
                              })
                          ) : (
                               <TableRow>
                                  <TableCell colSpan={4} className="text-center">No appointments scheduled for today.</TableCell>
                               </TableRow>
                          )}
                      </TableBody>
                    </Table>
                    <ScrollBar orientation="horizontal" />
                  </ScrollArea>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
