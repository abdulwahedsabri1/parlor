'use client';
import Link from 'next/link';
import { Flame, Instagram, Facebook, Twitter } from 'lucide-react';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { BusinessInfo } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';

const daysOrder: (keyof BusinessInfo['workingHours'])[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];


export function WebsiteFooter() {
  const firestore = useFirestore();
  const businessInfoRef = useMemoFirebase(() => firestore ? doc(firestore, 'businessInfo', 'main') : null, [firestore]);
  const { data: businessInfo, isLoading } = useDoc<BusinessInfo>(businessInfoRef);


  return (
    <footer className="border-t bg-secondary/50">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <Link href="/" className="flex items-center space-x-2">
              <Flame className="h-6 w-6 text-primary" />
              <span className="font-bold font-headline text-lg">
                 {isLoading ? <Skeleton className="h-6 w-24" /> : businessInfo?.name || 'GlamFlow Salon'}
              </span>
            </Link>
            <p className="text-muted-foreground text-sm">
              Your Beauty, Our Passion.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-4 font-headline">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/about" className="text-muted-foreground hover:text-primary transition-colors">About Us</Link></li>
              <li><Link href="/services" className="text-muted-foreground hover:text-primary transition-colors">Services</Link></li>
              <li><Link href="/contact" className="text-muted-foreground hover:text-primary transition-colors">Contact</Link></li>
              <li><Link href="/book" className="text-muted-foreground hover:text-primary transition-colors">Book Now</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-4 font-headline">Contact Info</h3>
             {isLoading ? (
                <div className="space-y-2">
                    <Skeleton className="h-4 w-4/5" />
                    <Skeleton className="h-4 w-3/5" />
                    <Skeleton className="h-4 w-4/5" />
                </div>
            ) : (
                 <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>{businessInfo?.address || '123 Beauty Lane, Glam City, GC 12345'}</li>
                    <li>{businessInfo?.phoneNumber || '(123) 456-7890'}</li>
                    <li>{businessInfo?.email || 'contact@glamflow.com'}</li>
                </ul>
            )}
          </div>
          <div>
            <h3 className="font-semibold mb-4 font-headline">Opening Hours</h3>
             {isLoading ? (
                 <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                </div>
             ) : (
                <ul className="space-y-2 text-sm text-muted-foreground">
                    {businessInfo?.workingHours && daysOrder.map(day => (
                        <li key={day}>
                            <span className="capitalize font-medium text-foreground/80">{day.substring(0,3)}:</span> {businessInfo.workingHours[day]}
                        </li>
                    ))}
                    {!businessInfo?.workingHours && (
                        <>
                            <li>Mon - Sat: 9am - 7pm</li>
                            <li>Sun: Closed</li>
                        </>
                    )}
                </ul>
             )}
          </div>
        </div>
        <div className="mt-8 pt-8 border-t flex flex-col sm:flex-row justify-between items-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} {businessInfo?.name || 'GlamFlow Salon'}. All rights reserved.
          </p>
          <div className="flex space-x-4 mt-4 sm:mt-0">
            <Link href="#" className="text-muted-foreground hover:text-primary transition-colors"><Instagram size={20} /></Link>
            <Link href="#" className="text-muted-foreground hover:text-primary transition-colors"><Facebook size={20} /></Link>
            <Link href="#" className="text-muted-foreground hover:text-primary transition-colors"><Twitter size={20} /></Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
