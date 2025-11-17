'use client';
import Image from 'next/image';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Star } from 'lucide-react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { CustomerTestimonial } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';


export function Testimonials() {
  const firestore = useFirestore();

  const testimonialsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'customerTestimonials');
  }, [firestore]);

  const { data: testimonials, isLoading } = useCollection<CustomerTestimonial>(testimonialsQuery);

  return (
    <section className="py-16 sm:py-24 bg-background">
      <div className="container px-4 text-center">
        <h2 className="text-3xl md:text-4xl font-headline text-foreground tracking-tight">
          What Our Clients Say
        </h2>
        <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
          Hear from our happy clients and see why they trust GlamFlow.
        </p>
        <Carousel
          opts={{
            align: 'start',
            loop: true,
          }}
          className="w-full max-w-4xl mx-auto mt-12"
        >
          <CarouselContent>
            {isLoading && Array.from({length: 2}).map((_, index) => (
                <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/2">
                     <div className="p-1">
                        <Card className="shadow-lg h-full glassmorphism">
                            <CardContent className="flex flex-col items-center justify-center p-8 text-center h-full animate-pulse">
                                <Skeleton className="w-20 h-20 mb-4 rounded-full" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-3/4 mt-2" />
                                <Skeleton className="h-5 w-24 mt-4" />
                                <Skeleton className="h-6 w-1/3 mt-4" />
                            </CardContent>
                        </Card>
                     </div>
                </CarouselItem>
            ))}
            {!isLoading && testimonials?.map((testimonial, index) => (
              <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/2">
                <div className="p-1">
                  <Card className="shadow-lg h-full glassmorphism rounded-2xl">
                    <CardContent className="flex flex-col items-center justify-center p-8 text-center h-full">
                      <Avatar className="w-20 h-20 mb-4 border-2 border-primary">
                        <AvatarImage
                          src={testimonial.customerImageUrl || `https://picsum.photos/seed/${testimonial.id}/100/100`}
                          alt={testimonial.customerName}
                        />
                        <AvatarFallback>
                          {testimonial.customerName.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <p className="text-muted-foreground italic text-sm">
                        "{testimonial.testimonialText}"
                      </p>
                      {testimonial.rating && (
                        <div className="flex items-center mt-4">
                            {Array.from({ length: 5 }).map(
                            (_, i) => (
                                <Star
                                key={i}
                                className={`w-5 h-5 ${i < testimonial.rating ? 'text-primary fill-primary' : 'text-muted-foreground/30'}`}
                                />
                            )
                            )}
                        </div>
                      )}
                      <h3 className="mt-4 font-bold font-headline text-lg">
                        {testimonial.customerName}
                      </h3>
                    </CardContent>
                  </Card>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hover:bg-primary hover:text-primary-foreground" />
          <CarouselNext className="hover:bg-primary hover:text-primary-foreground" />
        </Carousel>
      </div>
    </section>
  );
}
