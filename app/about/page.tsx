'use client';
import { useMemo } from 'react';
import Image from 'next/image';
import { Instagram, Facebook, Twitter, Award, Gem, Heart } from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCollection, useFirestore, useMemoFirebase, useDoc } from '@/firebase';
import type { Staff, BusinessInfo } from '@/lib/types';
import { collection, doc } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';

export default function AboutPage() {
  const firestore = useFirestore();
  const staffQuery = useMemoFirebase(() => firestore ? collection(firestore, 'staff') : null, [firestore]);
  const { data: team, isLoading } = useCollection<Staff>(staffQuery);
  
  const businessInfoRef = useMemoFirebase(() => firestore ? doc(firestore, 'businessInfo', 'main') : null, [firestore]);
  const { data: businessInfo } = useDoc<BusinessInfo>(businessInfoRef);

  const salonImage = "https://images.unsplash.com/photo-1600948836101-f9ffda59d250?q=80&w=1974&auto=format&fit=crop";

  return (
    <div className="bg-background text-foreground">
      {/* Hero Section */}
      <div className="relative h-64 md:h-80 w-full">
        <Image
          src="https://images.unsplash.com/photo-1596701062351-8c2c14d1fdd0?q=80&w=2070&auto=format&fit=crop"
          alt="Abstract background of soft textures"
          fill
          className="object-cover"
          data-ai-hint="beauty background abstract"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative h-full flex flex-col items-center justify-center text-white text-center p-4">
          <h1 className="text-4xl md:text-6xl font-headline tracking-tight">About GlamFlow</h1>
          <p className="mt-2 text-lg md:text-xl text-white/90">The story behind our passion for beauty.</p>
        </div>
      </div>

      <div className="container mx-auto py-16 px-4 sm:px-6 lg:px-8">
        {/* Our Story Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div className="order-2 md:order-1 space-y-6">
            <h2 className="text-3xl md:text-4xl font-headline tracking-tight text-foreground">Our Story</h2>
            <p className="text-lg text-muted-foreground">
              Founded in 2020, GlamFlow Salon was born from a passion for empowering individuals through beauty. Our mission is to provide a luxurious and welcoming space where artistry and personalized care combine to create an unforgettable experience.
            </p>
            <p className="text-muted-foreground">
              We believe that confidence is the best accessory. Our team of dedicated professionals is committed to using premium products and innovative techniques to help you look and feel your absolute best. At GlamFlow, it's not just about a service; it's about a transformation.
            </p>
            <div className="flex space-x-4 pt-4">
              <Link href="#" className="text-muted-foreground hover:text-primary"><Instagram /></Link>
              <Link href="#" className="text-muted-foreground hover:text-primary"><Facebook /></Link>
              <Link href="#" className="text-muted-foreground hover:text-primary"><Twitter /></Link>
            </div>
          </div>
          <div className="order-1 md:order-2 rounded-lg overflow-hidden shadow-2xl transform hover:scale-105 transition-transform duration-300">
            <Image
              src={salonImage}
              alt="GlamFlow Salon Interior"
              width={600}
              height={500}
              className="object-cover w-full h-full"
              data-ai-hint="modern salon interior"
            />
          </div>
        </div>

        {/* Our Mission Section */}
        <div className="py-24">
            <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-headline text-foreground tracking-tight">Our Mission & Values</h2>
                <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
                    The principles that guide our work every day.
                </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <Card className="text-center shadow-lg">
                    <CardHeader className="items-center">
                        <div className="bg-secondary p-4 rounded-full"><Award className="w-8 h-8 text-primary" /></div>
                        <CardTitle className="pt-4 font-headline">Excellence</CardTitle>
                    </CardHeader>
                    <CardContent className="text-muted-foreground">We strive for perfection in every service, ensuring you receive the highest quality of care and artistry.</CardContent>
                </Card>
                 <Card className="text-center shadow-lg">
                    <CardHeader className="items-center">
                        <div className="bg-secondary p-4 rounded-full"><Gem className="w-8 h-8 text-primary" /></div>
                        <CardTitle className="pt-4 font-headline">Quality</CardTitle>
                    </CardHeader>
                    <CardContent className="text-muted-foreground">We use only premium, industry-leading products that are both effective and kind to the environment.</CardContent>
                </Card>
                 <Card className="text-center shadow-lg">
                    <CardHeader className="items-center">
                        <div className="bg-secondary p-4 rounded-full"><Heart className="w-8 h-8 text-primary" /></div>
                        <CardTitle className="pt-4 font-headline">Personalization</CardTitle>
                    </CardHeader>
                    <CardContent className="text-muted-foreground">Your experience is unique. We listen to your needs to create a personalized journey to beauty and confidence.</CardContent>
                </Card>
            </div>
        </div>

        {/* Meet Our Team Section */}
        <div className="text-center">
          <h2 className="text-3xl md:text-4xl font-headline text-foreground tracking-tight">Meet Our Team</h2>
          <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
            The heart of GlamFlow is our talented family of stylists and beauty experts.
          </p>
          <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-8">
            {isLoading && Array.from({length: 5}).map((_, i) => (
                <div key={i} className="text-center space-y-4 group animate-pulse">
                    <Skeleton className="h-32 w-32 md:h-40 md:w-40 mx-auto rounded-full" />
                    <Skeleton className="h-6 w-24 mx-auto rounded-md" />
                </div>
            ))}
            {!isLoading && team?.map(member => (
              <div key={member.id} className="text-center space-y-4 group">
                <div className="relative h-32 w-32 md:h-40 md:w-40 mx-auto rounded-full overflow-hidden shadow-lg border-4 border-transparent group-hover:border-primary transition-colors duration-300">
                  <Avatar className="h-full w-full">
                    <AvatarImage src={member.avatarUrl} alt={member.name} className="object-cover" />
                    <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                </div>
                <h3 className="font-semibold font-headline text-lg transition-colors group-hover:text-primary"
                >{member.name}</h3>
                <p className="text-sm text-muted-foreground">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
