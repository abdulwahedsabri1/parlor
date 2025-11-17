'use client';
import { useState, useMemo } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Service } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function ServicesPage() {
  const firestore = useFirestore();
  const servicesCollection = useMemoFirebase(() => firestore ? collection(firestore, 'services') : null, [firestore]);
  const { data: services, isLoading } = useCollection<Service>(servicesCollection);
  
  const [filter, setFilter] = useState<'All' | 'Hair' | 'Nails' | 'Skin' | 'Other'>('All');
  
  const categories: ('All' | Service['category'])[] = ['All', 'Hair', 'Skin', 'Nails', 'Other'];

  const filteredServices = useMemo(() => {
    if (!services) return [];
    if (filter === 'All') return services;
    return services.filter(service => service.category === filter);
  }, [services, filter]);

  return (
    <div className="container mx-auto py-16 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-headline text-foreground tracking-tight">Our Services</h1>
        <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
          Discover our wide range of services designed to make you look and feel your best.
        </p>
      </div>

      <div className="flex justify-center mb-8 flex-wrap gap-2">
        {categories.map(category => (
          <Button 
            key={category} 
            variant={filter === category ? "default" : "outline"}
            onClick={() => setFilter(category)}
            className={cn(
              "transition-colors",
              filter === category ? "bg-accent text-accent-foreground hover:bg-accent/90" : "hover:bg-accent/10 hover:text-accent hover:border-accent"
            )}
          >
            {category}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {isLoading && Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="shadow-lg animate-pulse">
            <CardHeader><div className="h-6 bg-muted rounded w-3/4"></div></CardHeader>
            <CardContent><div className="h-4 bg-muted rounded w-1/2"></div></CardContent>
            <CardFooter><div className="h-10 bg-muted rounded w-1/4"></div></CardFooter>
          </Card>
        ))}
        {filteredServices.map(service => (
          <Card key={service.id} className="shadow-lg flex flex-col transition-all duration-300 rounded-xl border border-transparent hover:border-primary/20 hover:shadow-xl hover:-translate-y-1">
            <CardHeader>
              <div className="flex justify-between items-start">
                <CardTitle className="font-headline text-2xl">{service.name}</CardTitle>
                <Badge variant="outline" className="border-primary/50 text-primary">{service.category}</Badge>
              </div>
              <CardDescription className="pt-2">
                {service.description || `${service.duration} min treatment`}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <p className="text-3xl font-bold font-headline text-foreground">₹{service.price.toFixed(2)}</p>
            </CardContent>
            <CardFooter>
              <Button asChild className="w-full">
                <Link href={`/book?serviceId=${service.id}`}>Book Appointment</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
