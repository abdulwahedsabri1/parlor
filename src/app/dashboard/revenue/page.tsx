'use client';

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMemo, useState } from "react";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, query } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { CalendarIcon } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format, startOfWeek, endOfWeek, eachDayOfInterval, getMonth, getYear, parseISO } from "date-fns";
import { cn } from "@/lib/utils";
import type { Revenue, RevenueData } from "@/lib/types";


export default function RevenuePage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [cashAmount, setCashAmount] = useState<number | string>('');
  const [cashDescription, setCashDescription] = useState('');
  const [date, setDate] = useState<Date | undefined>(new Date());

  // Fetch live data from Firestore
  const revenueQuery = useMemoFirebase(() => firestore ? collection(firestore, 'revenue') : null, [firestore]);
  const { data: revenueDocs, isLoading } = useCollection<Revenue>(revenueQuery);

  const handleAddCash = () => {
    if (firestore && typeof cashAmount === 'number' && cashAmount > 0 && date) {
      const revenueData = {
        amount: cashAmount,
        description: cashDescription || 'Cash transaction',
        date: date.toISOString(),
      };
      addDocumentNonBlocking(collection(firestore, 'revenue'), revenueData);
      toast({
        title: 'Cash Added',
        description: `₹${cashAmount.toFixed(2)} has been added to revenue.`,
      });
      setCashAmount('');
      setCashDescription('');
      setDate(new Date());
    } else {
      toast({
        variant: 'destructive',
        title: 'Invalid Input',
        description: 'Please enter a valid cash amount and select a date.',
      });
    }
  };

  // Process data for charts
  const { dailyData, weeklyData, monthlyData } = useMemo(() => {
    if (!revenueDocs) {
      return { dailyData: [], weeklyData: [], monthlyData: [] };
    }

    const now = new Date();
    
    // Weekly/Daily Data Processing
    const startOfThisWeek = startOfWeek(now, { weekStartsOn: 1 }); // Monday
    const endOfThisWeek = endOfWeek(now, { weekStartsOn: 1 });
    const weekDays = eachDayOfInterval({ start: startOfThisWeek, end: endOfThisWeek });
    
    const weeklyRevenueMap = new Map<string, number>();
    weekDays.forEach(day => weeklyRevenueMap.set(format(day, 'yyyy-MM-dd'), 0));
    
    revenueDocs.forEach(doc => {
      const docDate = parseISO(doc.date);
      if (docDate >= startOfThisWeek && docDate <= endOfThisWeek) {
        const dayKey = format(docDate, 'yyyy-MM-dd');
        weeklyRevenueMap.set(dayKey, (weeklyRevenueMap.get(dayKey) || 0) + doc.amount);
      }
    });

    const processedWeeklyData: RevenueData[] = Array.from(weeklyRevenueMap.entries()).map(([date, total]) => ({
      name: format(parseISO(date), 'EEE'), // Mon, Tue, etc.
      revenue: total,
    }));
    
    // Daily data is just today's revenue from the weekly map
    const todayKey = format(now, 'yyyy-MM-dd');
    const processedDailyData: RevenueData[] = [{ name: 'Today', revenue: weeklyRevenueMap.get(todayKey) || 0 }];


    // Monthly Data Processing
    const currentYear = getYear(now);
    const monthlyRevenueMap = new Map<number, number>();
    for (let i = 0; i < 12; i++) {
        monthlyRevenueMap.set(i, 0); // Initialize months 0-11
    }

    revenueDocs.forEach(doc => {
        const docDate = parseISO(doc.date);
        if (getYear(docDate) === currentYear) {
            const month = getMonth(docDate);
            monthlyRevenueMap.set(month, (monthlyRevenueMap.get(month) || 0) + doc.amount);
        }
    });

    const processedMonthlyData: RevenueData[] = Array.from(monthlyRevenueMap.entries()).map(([month, total]) => ({
        name: format(new Date(currentYear, month), 'MMM'), // Jan, Feb, etc.
        month: month,
        revenue: total
    }));
    
    processedMonthlyData.sort((a,b) => a.month! - b.month!);


    return { dailyData: processedDailyData, weeklyData: processedWeeklyData, monthlyData: processedMonthlyData.map(({name, revenue}) => ({name, revenue})) };

  }, [revenueDocs]);


  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-headline tracking-tight">
          Revenue Analytics
        </h1>
      </div>

      <Card className="shadow-md">
        <CardHeader>
          <CardTitle className="font-headline">Record Manual Revenue</CardTitle>
          <CardDescription>
            Add cash transactions or other revenue not tied to appointments.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid md:grid-cols-3 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="cash-amount">Amount (₹)</Label>
            <Input
              id="cash-amount"
              type="number"
              placeholder="e.g., 500.00"
              value={cashAmount}
              onChange={(e) => setCashAmount(e.target.value ? parseFloat(e.target.value) : '')}
              min="0"
              step="0.01"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="cash-description">Description (Optional)</Label>
            <Input
              id="cash-description"
              placeholder="e.g., Product Sale"
              value={cashDescription}
              onChange={(e) => setCashDescription(e.target.value)}
            />
          </div>
           <div className="grid gap-2">
            <Label htmlFor="date">Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "justify-start text-left font-normal",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleAddCash} className="bg-accent text-accent-foreground hover:bg-accent/90">Add Cash Revenue</Button>
        </CardFooter>
      </Card>

      <Tabs defaultValue="weekly" className="space-y-4">
        <TabsList>
          <TabsTrigger value="daily">Daily</TabsTrigger>
          <TabsTrigger value="weekly">Weekly</TabsTrigger>
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
        </TabsList>
        <TabsContent value="daily">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="font-headline">Today's Revenue</CardTitle>
              <CardDescription>
                A summary of revenue recorded today.
              </CardDescription>
            </CardHeader>
            <CardContent>
               {isLoading ? <div className="h-[350px] w-full bg-muted rounded animate-pulse" /> : <RevenueChart data={dailyData} />}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="weekly">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="font-headline">Weekly Revenue</CardTitle>
              <CardDescription>
                A look at revenue generated throughout this week.
              </CardDescription>
            </CardHeader>
            <CardContent>
               {isLoading ? <div className="h-[350px] w-full bg-muted rounded animate-pulse" /> : <RevenueChart data={weeklyData} />}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="monthly">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="font-headline">Monthly Revenue</CardTitle>
              <CardDescription>
                A look at revenue generated throughout this year.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? <div className="h-[350px] w-full bg-muted rounded animate-pulse" /> : <RevenueChart data={monthlyData} />}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
