
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useDoc, useMemoFirebase, useAuth } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import type { User, BusinessInfo } from '@/lib/types';
import { updateEmail } from 'firebase/auth';
import Image from 'next/image';

const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;

export default function SettingsPage() {
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const auth = useAuth();

  // --- State for Profile Settings ---
  const userDocRef = useMemoFirebase(() => (user && firestore) ? doc(firestore, 'users', user.uid) : null, [user, firestore]);
  const { data: userData, isLoading: isUserDocLoading } = useDoc<User>(userDocRef);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // --- State for Business Info Settings ---
  const businessInfoDocRef = useMemoFirebase(() => firestore ? doc(firestore, 'businessInfo', 'main') : null, [firestore]);
  const { data: businessInfoData, isLoading: isBusinessInfoLoading } = useDoc<BusinessInfo>(businessInfoDocRef);
  const [businessInfo, setBusinessInfo] = useState<Omit<BusinessInfo, 'id'>>({
    name: '',
    address: '',
    phoneNumber: '',
    email: '',
    websiteUrl: '',
    logoUrl: '',
    themeColor: '#FFD52A',
    workingHours: {
      monday: '', tuesday: '', wednesday: '', thursday: '', friday: '', saturday: '', sunday: ''
    }
  });
  const [isSavingBusiness, setIsSavingBusiness] = useState(false);
  const [applyAllHours, setApplyAllHours] = useState('');

  useEffect(() => {
    if (userData) {
      setFullName(userData.name || '');
    }
    if (user?.email) {
      setEmail(user.email);
    }
  }, [userData, user]);

  useEffect(() => {
    if (businessInfoData) {
      setBusinessInfo({
        name: businessInfoData.name || '',
        address: businessInfoData.address || '',
        phoneNumber: businessInfoData.phoneNumber || '',
        email: businessInfoData.email || '',
        websiteUrl: businessInfoData.websiteUrl || '',
        logoUrl: businessInfoData.logoUrl || '',
        themeColor: businessInfoData.themeColor || '#FFD52A',
        workingHours: businessInfoData.workingHours || {
          monday: '9:00 AM - 7:00 PM',
          tuesday: '9:00 AM - 7:00 PM',
          wednesday: '9:00 AM - 7:00 PM',
          thursday: '9:00 AM - 7:00 PM',
          friday: '9:00 AM - 7:00 PM',
          saturday: '10:00 AM - 6:00 PM',
          sunday: 'Closed',
        }
      });
    }
  }, [businessInfoData]);


  const handleProfileSave = async () => {
    setIsSavingProfile(true);
    if (!user || !firestore || !auth?.currentUser) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'You must be logged in to save settings.',
      });
      setIsSavingProfile(false);
      return;
    }

    try {
      const userRef = doc(firestore, 'users', user.uid);
      const nameParts = fullName.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';
      
      updateDocumentNonBlocking(userRef, {
        name: fullName,
        firstName: firstName,
        lastName: lastName,
      });

      if (email !== user.email) {
        await updateEmail(auth.currentUser, email);
        updateDocumentNonBlocking(userRef, { email: email });
        // Also update staff doc if it exists
        const staffRef = doc(firestore, 'staff', user.uid);
        updateDocumentNonBlocking(staffRef, { email: email });
      }

      toast({
        title: 'Profile Saved',
        description: 'Your profile has been updated successfully.',
      });

    } catch (error: any) {
      console.error("Error updating profile:", error);
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: error.message || 'There was a problem saving your profile.',
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleBusinessInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value, type } = e.target;
     if (type === 'color') {
        if (firestore && businessInfoDocRef) {
            updateDocumentNonBlocking(businessInfoDocRef, { themeColor: value });
        }
    }
    setBusinessInfo(prev => ({ ...prev, [id]: value }));
  };
  
  const handleWorkingHoursChange = (day: keyof BusinessInfo['workingHours'], value: string) => {
    setBusinessInfo(prev => ({
      ...prev,
      workingHours: {
        ...prev.workingHours,
        [day]: value
      }
    }));
  };
  
  const handleApplyAllHours = () => {
      if (!applyAllHours) return;
      const newWorkingHours = { ...businessInfo.workingHours };
      daysOfWeek.forEach(day => {
          newWorkingHours[day] = applyAllHours;
      });
      setBusinessInfo(prev => ({ ...prev, workingHours: newWorkingHours }));
      toast({
          title: 'Hours Applied',
          description: `"${applyAllHours}" has been set for all days. Don't forget to save.`,
      })
  };

  const handleBusinessInfoSave = async () => {
    setIsSavingBusiness(true);
    if (!firestore || !businessInfoDocRef) return;
    
    try {
      // Using setDoc with merge: true to create or update the singleton document.
      await setDoc(businessInfoDocRef, businessInfo, { merge: true });
      toast({
        title: 'Business Info Saved',
        description: 'Your changes have been saved successfully.',
      });
    } catch(error: any) {
       toast({
        variant: 'destructive',
        title: 'Save Failed',
        description: error.message || 'There was a problem saving business info.',
      });
    } finally {
      setIsSavingBusiness(false);
    }
  };

  const isLoading = isUserLoading || isUserDocLoading || isBusinessInfoLoading;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-headline tracking-tight">
          Settings
        </h1>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
            <Card className="shadow-md">
                <CardHeader>
                    <CardTitle className="font-headline">My Profile</CardTitle>
                    <CardDescription>
                    Update your personal account details.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                    <div className="grid gap-2">
                    <Label htmlFor="owner-name">Full Name</Label>
                    <Input 
                      id="owner-name" 
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      disabled={isLoading || isSavingProfile}
                      placeholder={isLoading ? 'Loading...' : 'Your full name'}
                    />
                    </div>
                    <div className="grid gap-2">
                    <Label htmlFor="owner-email">Email Address</Label>
                    <Input 
                      id="owner-email" 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isLoading || isSavingProfile}
                       placeholder={isLoading ? 'Loading...' : 'your@email.com'}
                    />
                    </div>
                </CardContent>
                <CardFooter className="border-t px-6 py-4">
                    <Button onClick={handleProfileSave} disabled={isLoading || isSavingProfile} className="bg-accent text-accent-foreground hover:bg-accent/90">
                      {isSavingProfile ? 'Saving...' : 'Save Profile'}
                    </Button>
                </CardFooter>
            </Card>

            <Card className="shadow-md">
                <CardHeader>
                    <CardTitle className="font-headline">Business Information</CardTitle>
                    <CardDescription>
                    Update your salon's public details and branding.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="name">Salon Name</Label>
                        <Input id="name" value={businessInfo.name} onChange={handleBusinessInfoChange} disabled={isLoading || isSavingBusiness}/>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="address">Address</Label>
                        <Input id="address" value={businessInfo.address} onChange={handleBusinessInfoChange} disabled={isLoading || isSavingBusiness}/>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="phoneNumber">Phone Number</Label>
                        <Input id="phoneNumber" value={businessInfo.phoneNumber} onChange={handleBusinessInfoChange} disabled={isLoading || isSavingBusiness}/>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="email">Public Email</Label>
                        <Input id="email" type="email" value={businessInfo.email} onChange={handleBusinessInfoChange} disabled={isLoading || isSavingBusiness}/>
                    </div>
                     <div className="grid grid-cols-2 gap-4 items-center">
                        <div className="grid gap-2">
                            <Label htmlFor="themeColor">Theme Color</Label>
                             <div className="relative">
                                <Input 
                                  id="themeColor" 
                                  value={businessInfo.themeColor} 
                                  onChange={handleBusinessInfoChange} 
                                  disabled={isLoading || isSavingBusiness}
                                  className="pr-12"
                                />
                                <Input 
                                    type="color"
                                    value={businessInfo.themeColor}
                                    onChange={handleBusinessInfoChange}
                                    id="themeColor"
                                    className="absolute top-1/2 right-2 -translate-y-1/2 h-8 w-8 p-1 cursor-pointer"
                                />
                            </div>
                        </div>
                        <div
                            className="w-full h-10 rounded-md border"
                            style={{ backgroundColor: businessInfo.themeColor }}
                        ></div>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="logoUrl">Logo URL</Label>
                        <Input id="logoUrl" value={businessInfo.logoUrl} onChange={handleBusinessInfoChange} disabled={isLoading || isSavingBusiness} placeholder="https://..."/>
                         {businessInfo.logoUrl && (
                            <div className="mt-4 p-4 border rounded-md bg-muted/50 flex items-center justify-center">
                                <Image src={businessInfo.logoUrl} alt="Logo Preview" width={100} height={100} className="object-contain rounded-md" />
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
        <div className="space-y-6">
           <Card className="shadow-md">
            <CardHeader>
                <CardTitle className="font-headline">Working Hours</CardTitle>
                <CardDescription>
                Set the weekly schedule for your salon. This will be shown on your public website.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
               <div className="p-4 border rounded-md bg-muted/50 space-y-2">
                 <Label htmlFor="apply-all-hours">Apply to all days</Label>
                 <div className="flex gap-2">
                    <Input
                        id="apply-all-hours"
                        value={applyAllHours}
                        onChange={(e) => setApplyAllHours(e.target.value)}
                        placeholder="e.g., 9:00 AM - 7:00 PM"
                        disabled={isLoading || isSavingBusiness}
                    />
                    <Button onClick={handleApplyAllHours} disabled={isLoading || isSavingBusiness} className="bg-accent text-accent-foreground hover:bg-accent/90">Apply</Button>
                </div>
               </div>
              {daysOfWeek.map(day => (
                <div key={day} className="grid grid-cols-3 items-center gap-4">
                    <Label className="capitalize col-span-1">{day}</Label>
                    <Input 
                      className="col-span-2"
                      value={businessInfo.workingHours[day]}
                      onChange={(e) => handleWorkingHoursChange(day, e.target.value)}
                      placeholder="e.g., 9:00 AM - 7:00 PM or Closed"
                      disabled={isLoading || isSavingBusiness}
                    />
                </div>
              ))}
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
                <Button onClick={handleBusinessInfoSave} disabled={isLoading || isSavingBusiness} className="bg-accent text-accent-foreground hover:bg-accent/90">
                  {isSavingBusiness ? 'Saving...' : 'Save All Business Info'}
                  </Button>
            </CardFooter>
            </Card>
        </div>
      </div>
    </div>
  );
}
