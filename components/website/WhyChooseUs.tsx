'use client';
import { Users, Gem, Heart } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/card';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { BusinessInfo } from '@/lib/types';


const features = [
  {
    icon: () => <Users className="w-10 h-10 gold-gradient-text" />,
    title: 'Experienced Stylists',
    description:
      'Our team consists of highly skilled and passionate professionals dedicated to their craft.',
  },
  {
    icon: () => <Gem className="w-10 h-10 gold-gradient-text" />,
    title: 'Premium Products',
    description:
      'We use only top-of-the-line, cruelty-free products to ensure the best results for you and the environment.',
  },
  {
    icon: () => <Heart className="w-10 h-10 gold-gradient-text" />,
    title: 'Personalized Care',
    description:
      'Every service is tailored to your unique needs and preferences for a truly personal experience.',
  },
];

export function WhyChooseUs() {

  return (
    <section className="py-16 sm:py-24 bg-secondary/30">
      <div className="container px-4 text-center">
        <h2 className="text-3xl md:text-4xl font-headline text-foreground tracking-tight">
          Why Choose GlamFlow?
        </h2>
        <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
          Discover the difference a little luxury and a lot of care can make.
        </p>
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="glassmorphism border-2 border-transparent hover:border-primary/20 hover:shadow-xl transition-all duration-300 text-center rounded-2xl hover:-translate-y-2"
            >
              <CardHeader className="items-center">
                <div className="bg-primary/10 p-4 rounded-full">
                  {feature.icon()}
                </div>
                <CardTitle className="mt-4 font-headline text-2xl">
                  {feature.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
