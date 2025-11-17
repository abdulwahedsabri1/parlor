
'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Flame } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useAuth, useFirestore, useUser } from '@/firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import type { User, Staff } from '@/lib/types';
import { writeBatch, doc } from 'firebase/firestore';

export default function SignupPage() {
    const loginImage = {
        imageUrl: 'https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwyfHxzYWxvbiUyMGludGVyaW9yfGVufDB8fHx8MTc2MTg5NDc0MXww&ixlib=rb-4.1.0&q=80&w=1080',
        description: 'A stylish salon interior',
        imageHint: 'salon interior'
    };
    const auth = useAuth();
    const firestore = useFirestore();
    const router = useRouter();
    const { toast } = useToast();
    const { user: authenticatedUser, isUserLoading } = useUser();
    
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (authenticatedUser && !isUserLoading) {
           router.push('/dashboard');
        }
    }, [authenticatedUser, isUserLoading, router]);

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        if (!auth || !firestore) {
             toast({ variant: 'destructive', title: 'Error', description: 'Firebase not initialized.' });
             setIsLoading(false);
             return;
        }

        try {
            // All signups from this public page are 'user' role
            const role = 'user';

            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            const batch = writeBatch(firestore);

            // Create user document
            const userDocRef = doc(firestore, 'users', user.uid);
            const nameParts = name.split(' ');
            const newUser: User = {
                id: user.uid,
                email: user.email!,
                role: role,
                createdAt: new Date().toISOString(),
                name: name,
                firstName: nameParts[0] || '',
                lastName: nameParts.slice(1).join(' ') || '',
            };
            batch.set(userDocRef, newUser);

            await batch.commit();

            toast({ title: 'Account Created!', description: 'Welcome to GlamFlow! You can now book appointments.' });
            
            // Redirect to book page after signup
            router.push('/book');

        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Sign-up Failed', description: error.message });
            setIsLoading(false);
        }
    };
    
    // Guard against rendering if user is already logged in and redirecting
    if (isUserLoading || authenticatedUser) {
        return <div className="flex h-screen items-center justify-center">Loading...</div>;
    }


  return (
    <div className="w-full lg:grid lg:min-h-[100vh] lg:grid-cols-2 xl:min-h-[100vh]">
      <div className="flex items-center justify-center py-12">
        <div className="mx-auto grid w-[350px] gap-6">
          <div className="grid gap-2 text-center">
            <h1 className="text-3xl font-bold font-headline flex items-center justify-center gap-2">
              <Flame className="h-8 w-8 text-accent" />
              GlamFlow
            </h1>
            <p className="text-balance text-muted-foreground">
              Create an account to join our loyalty program and manage your bookings.
            </p>
          </div>
          <form onSubmit={handleSignup} className="grid gap-4">
             <div className="grid gap-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Jane Doe"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password" 
                required 
                value={password}
                onChange={e => setPassword(e.target.value)}
                disabled={isLoading}
                />
            </div>
            <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={isLoading}>
                {isLoading ? 'Creating Account...' : 'Create an account'}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            Already have an account?{" "}
            <Link href="/login" className="underline">
              Log in
            </Link>
          </div>
        </div>
      </div>
      <div className="hidden bg-muted lg:block">
        {loginImage && (
            <Image
                src={loginImage.imageUrl}
                alt={loginImage.description}
                data-ai-hint={loginImage.imageHint}
                width="1920"
                height="1080"
                className="h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
            />
        )}
      </div>
    </div>
  );
}
