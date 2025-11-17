'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '../ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { Service } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';

export function FeaturedServices() {
  const firestore = useFirestore();

  const featuredServicesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'services'), where('pinned', '==', true));
  }, [firestore]);

  const { data: featuredServices, isLoading } = useCollection<Service>(featuredServicesQuery);

  return (
    <section className="py-16 sm:py-24 bg-background">
      <div className="container px-4 text-center">
        <h2 className="text-3xl md:text-4xl font-headline text-foreground tracking-tight">
          Our Featured Services
        </h2>
        <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
          Indulge in our most popular treatments, crafted for your ultimate
          relaxation and beauty.
        </p>
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {isLoading && Array.from({ length: 3 }).map((_, i) => (
             <Card key={i} className="overflow-hidden shadow-lg rounded-lg animate-pulse glassmorphism">
                <Skeleton className="h-64 w-full" />
                <CardHeader>
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 mt-2 w-full" />
                </CardHeader>
                <CardFooter>
                    <Skeleton className="h-10 w-32" />
                </CardFooter>
            </Card>
          ))}
          {!isLoading && featuredServices?.map((service) => (
            <Card
              key={service.id}
              className="overflow-hidden glassmorphism shadow-md hover:shadow-xl transition-all duration-300 group rounded-2xl hover:-translate-y-2 border border-transparent hover:border-primary/40"
            >
              <div className="relative h-64 w-full">
                <Image
                  src={service.imageUrl || 'https://picsum.photos/seed/service/600/400'}
                  alt={service.name}
                  data-ai-hint="beauty service professional"
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"/>
              </div>
              <CardHeader>
                <div className='flex justify-between items-start'>
                    <CardTitle className="font-headline text-2xl text-left">
                        {service.name}
                    </CardTitle>
                    <p className="text-xl font-bold font-headline gold-gradient-text">₹{service.price.toFixed(2)}</p>
                </div>
                <CardDescription className="mt-2 text-left text-muted-foreground">
                  {service.description || 'A premium service to make you feel your best.'}
                </CardDescription>
              </CardHeader>
              <CardFooter>
                <Button asChild className="w-full bg-primary text-primary-foreground font-semibold hover:bg-primary/90 hover:shadow-lg hover:scale-105 transition-all duration-300 ease-in-out">
                  <Link href={`/book?serviceId=${service.id}`}>Book Now</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
           {!isLoading && featuredServices?.length === 0 && (
            <p className="col-span-full text-muted-foreground">No featured services at the moment. Please check back later!</p>
          )}
        </div>
      </div>
    </section>
  );
}
