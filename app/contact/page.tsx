'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { MapPin, Phone, Mail } from 'lucide-react';
import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, collection } from 'firebase/firestore';
import type { BusinessInfo } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';

export default function ContactPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const businessInfoRef = useMemoFirebase(
    () => (firestore ? doc(firestore, 'businessInfo', 'main') : null),
    [firestore]
  );
  const { data: businessInfo, isLoading } = useDoc<BusinessInfo>(businessInfoRef);


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore) {
      toast({ variant: 'destructive', title: 'Database not connected.' });
      return;
    }
    if (!formData.name || !formData.email || !formData.message) {
      toast({ variant: 'destructive', title: 'Please fill out all fields.' });
      return;
    }

    setIsSubmitting(true);
    addDocumentNonBlocking(collection(firestore, 'contactMessages'), {
      ...formData,
      createdAt: new Date().toISOString(),
    }).then(() => {
        toast({
            title: 'Message Sent!',
            description: "Thanks for reaching out. We'll get back to you soon.",
        });
        setFormData({ name: '', email: '', message: '' });
    }).catch(() => {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Could not send your message. Please try again.',
        });
    }).finally(() => {
        setIsSubmitting(false);
    });
  };

  return (
    <div className="container mx-auto py-16 px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-headline text-foreground tracking-tight">
          Get in Touch
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
          We're here to answer your questions or help you book your next
          appointment.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Contact Info and Map Column */}
        <div className="md:col-span-1 space-y-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="font-headline">Contact Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {isLoading ? (
                <>
                  <div className="flex items-start gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-32" />
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-32" />
                    </div>
                  </div>
                   <div className="flex items-start gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                     <div className="space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-32" />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-start gap-4">
                    <div className="bg-primary/20 p-3 rounded-full mt-1">
                      <MapPin className="h-5 w-5 text-accent" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold font-headline">Address</h3>
                      <p className="text-muted-foreground text-sm">
                        {businessInfo?.address || '123 Beauty Lane, Glam City, GC 12345'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="bg-primary/20 p-3 rounded-full mt-1">
                      <Phone className="h-5 w-5 text-accent" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold font-headline">Phone</h3>
                      <p className="text-muted-foreground text-sm">
                        {businessInfo?.phoneNumber || '(123) 456-7890'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="bg-primary/20 p-3 rounded-full mt-1">
                      <Mail className="h-5 w-5 text-accent" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold font-headline">Email</h3>
                      <p className="text-muted-foreground text-sm">
                        {businessInfo?.email || 'contact@glamflow.com'}
                      </p>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
          <div className="rounded-lg overflow-hidden h-64 md:h-80 shadow-lg">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3153.228169993361!2d-122.420679!3d37.783091!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8085809a6b3ce2a1%3A0x4a794f3a3a5f1e1a!2sUnion%20Square!5e0!3m2!1sen!2sus!4v1628526002930!5m2!1sen!2sus!4v1628526002930"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
        </div>

        {/* Contact Form Column */}
        <div className="md:col-span-2">
          <Card className="bg-card p-8 rounded-lg shadow-lg h-full">
            <CardHeader className="p-0 mb-6">
              <CardTitle className="text-2xl font-bold font-headline">
                Send Us a Message
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid gap-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" placeholder="Your Name" value={formData.name} onChange={handleInputChange} required disabled={isSubmitting}/>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="you@example.com" value={formData.email} onChange={handleInputChange} required disabled={isSubmitting}/>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    placeholder="Your message..."
                    rows={8}
                    value={formData.message}
                    onChange={handleInputChange}
                    required
                    disabled={isSubmitting}
                  />
                </div>
                <div className="flex justify-end items-center pt-2">
                  <Button
                    type="submit"
                    className="bg-accent text-accent-foreground hover:bg-accent/90"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Sending...' : 'Send Message'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
