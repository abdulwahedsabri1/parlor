'use client';

import { Award, Gift, Star, Gem, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { MembershipTier, Offer } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { useUser } from '@/firebase';
import Link from 'next/link';

const tierIcons: { [key: string]: JSX.Element } = {
  Silver: <Star className="w-8 h-8 text-slate-400" />,
  Gold: <Gem className="w-8 h-8 text-yellow-500" />,
  Platinum: <Crown className="w-8 h-8 text-blue-400" />,
};

export default function LoyaltyPage() {
  const firestore = useFirestore();
  const { user } = useUser();

  const tiersQuery = useMemoFirebase(() => firestore ? collection(firestore, 'membershipTiers') : null, [firestore]);
  const { data: tiers, isLoading: isLoadingTiers } = useCollection<MembershipTier>(tiersQuery);
  
  const offersQuery = useMemoFirebase(() => firestore ? collection(firestore, 'offers') : null, [firestore]);
  const { data: offers, isLoading: isLoadingOffers } = useCollection<Offer>(offersQuery);

  const sortedTiers = tiers?.sort((a, b) => a.minPoints - b.minPoints);

  return (
    <div className="container mx-auto py-16 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-headline text-foreground tracking-tight">
          Loyalty & Memberships
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
          Join our exclusive club and get rewarded for your loyalty. More pampering, more perks, more GlamFlow.
        </p>
      </div>

      {/* Membership Tiers Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        {isLoadingTiers && Array.from({length: 3}).map((_, i) => (
            <Card key={i} className="shadow-lg text-center animate-pulse">
                <CardHeader className="items-center">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <Skeleton className="h-6 w-24 mt-4" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-4 w-32 mx-auto" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6 mx-auto" />
                </CardContent>
            </Card>
        ))}
        {sortedTiers?.map((tier) => (
          <Card key={tier.id} className="shadow-lg text-center flex flex-col">
            <CardHeader className="items-center">
              <div className="bg-primary/10 p-4 rounded-full mb-2">
                {tierIcons[tier.name] || <Star className="w-8 h-8 text-accent" />}
              </div>
              <CardTitle className="font-headline text-2xl">{tier.name}</CardTitle>
              <CardDescription>From {tier.minPoints} Points</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow space-y-2 text-muted-foreground text-sm">
              <p>{tier.description}</p>
              <p>Earn {tier.pointsMultiplier}x points on every purchase.</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* How it works Section */}
      <div className="text-center my-16">
          <h2 className="text-3xl font-headline text-foreground tracking-tight">How It Works</h2>
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
              <div className="flex items-start gap-4">
                  <div className="bg-primary/20 p-3 rounded-full mt-1"><Star className="h-6 w-6 text-accent"/></div>
                  <div>
                      <h3 className="font-headline text-lg">Earn Points</h3>
                      <p className="text-muted-foreground text-sm">Get points for every service and product purchase at GlamFlow Salon.</p>
                  </div>
              </div>
              <div className="flex items-start gap-4">
                  <div className="bg-primary/20 p-3 rounded-full mt-1"><Gift className="h-6 w-6 text-accent"/></div>
                  <div>
                      <h3 className="font-headline text-lg">Redeem Rewards</h3>
                      <p className="text-muted-foreground text-sm">Use your points to get discounts, free services, and exclusive products.</p>
                  </div>
              </div>
              <div className="flex items-start gap-4">
                  <div className="bg-primary/20 p-3 rounded-full mt-1"><Award className="h-6 w-6 text-accent"/></div>
                  <div>
                      <h3 className="font-headline text-lg">Unlock Tiers</h3>
                      <p className="text-muted-foreground text-sm">The more you visit, the more you earn, unlocking higher tiers with better perks.</p>
                  </div>
              </div>
          </div>
      </div>

      {/* Exclusive Offers */}
      <div className="my-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-headline text-foreground tracking-tight">
            Exclusive Member Offers
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
            Special rewards, just for our members.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {isLoadingOffers && Array.from({length: 2}).map((_, i) => (
                <Card key={i} className="flex flex-row items-center p-4 animate-pulse">
                    <Skeleton className="h-12 w-12 rounded-lg" />
                    <div className="ml-4 flex-1 space-y-2">
                        <Skeleton className="h-5 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                    </div>
                </Card>
            ))}
          {offers?.map((offer) => (
            <Card key={offer.id} className="flex flex-row items-center p-4 shadow-sm hover:shadow-md transition-shadow">
              <div className="bg-primary/20 p-3 rounded-lg">
                <Gift className="h-6 w-6 text-accent" />
              </div>
              <div className="ml-4">
                <h3 className="font-semibold font-headline">{offer.name}</h3>
                <p className="text-sm text-muted-foreground">{offer.description}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
      
      <Separator className="my-16" />

      {/* Digital Membership Card Section */}
      <div className="text-center">
        <h2 className="text-3xl font-headline text-foreground tracking-tight">Your Digital Membership Card</h2>
        <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
          Access your points, rewards, and tier status anytime, right from your phone.
        </p>
        <div className="mt-8 flex justify-center">
          <Card className="w-full max-w-sm shadow-2xl bg-gradient-to-br from-accent/90 to-primary/90 p-6 rounded-2xl text-primary-foreground">
            <div className="flex justify-between items-start">
              <h3 className="font-headline text-2xl">GlamFlow</h3>
              <Star className="w-6 h-6" />
            </div>
            <div className="mt-8">
              <p className="text-sm uppercase tracking-widest">{user ? user.displayName || 'Valued Member' : 'Valued Member'}</p>
              <p className="text-lg font-semibold">{user ? user.email : 'Join to see your details'}</p>
            </div>
            <div className="mt-6 flex justify-between items-end">
              <div>
                <p className="text-sm">Points</p>
                <p className="text-2xl font-bold">{user ? '1,250' : '0'}</p>
              </div>
              <p className="font-semibold">{user ? 'Gold' : 'Silver'} Tier</p>
            </div>
          </Card>
        </div>
      </div>

       <div className="mt-16 text-center">
         <h2 className="text-3xl font-headline text-foreground tracking-tight">Ready to Join?</h2>
         <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
              Sign up today to start earning points and enjoying exclusive member benefits.
         </p>
         <Button asChild size="lg" className="mt-8 bg-accent text-accent-foreground hover:bg-accent/90 shadow-lg transition-transform hover:scale-105">
           <Link href="/signup">Create Your Account</Link>
         </Button>
       </div>

    </div>
  );
}
