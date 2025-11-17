'use client';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export function HeroSection() {
  const heroImage = {
    imageUrl: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?q=80&w=2070&auto=format&fit=crop',
    description: 'A luxurious salon interior with modern styling chairs and large mirrors.',
    imageHint: 'salon interior luxury'
  };

  return (
    <section className="relative h-[70vh] md:h-[90vh] w-full flex items-center justify-center text-center text-white">
      <div className="absolute inset-0">
        <Image
          src={heroImage.imageUrl}
          alt={heroImage.description}
          data-ai-hint={heroImage.imageHint}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
      </div>
      <div className="relative z-10 p-4">
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-headline tracking-tight text-white animate-fade-in-down">
          Your Beauty, Our Passion
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-white/90 animate-fade-in-up">
          Experience the art of beauty and unlock your inner radiance at GlamFlow Salon.
        </p>
        <div className="mt-8 flex justify-center animate-fade-in-up animation-delay-300">
          <Button 
            size="lg" 
            asChild 
            className="bg-primary text-primary-foreground font-semibold px-8 py-3 rounded-full shadow-lg hover:shadow-primary/40 hover:scale-105 transition-all duration-300 ease-in-out"
          >
            <Link href="/book">Book Now</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
