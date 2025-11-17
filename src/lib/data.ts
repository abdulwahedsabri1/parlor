import type { Appointment, Staff, Service, RevenueData } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const staffImages = {
  staff1: PlaceHolderImages.find(img => img.id === 'staff1')?.imageUrl || '',
  staff2: PlaceHolderImages.find(img => img.id === 'staff2')?.imageUrl || '',
  staff3: PlaceHolderImages.find(img => img.id === 'staff3')?.imageUrl || '',
  staff4: PlaceHolderImages.find(img => img.id === 'staff4')?.imageUrl || '',
  staff5: PlaceHolderImages.find(img => img.id === 'staff5')?.imageUrl || '',
};

export const mockAppointments: Appointment[] = [
  { id: '1', clientName: 'Jane Doe', service: 'Deluxe Manicure', staff: 'Olivia', date: '2024-07-29', time: '10:00 AM', status: 'confirmed', description: 'Regular client, loves a chat.' },
  { id: '2', clientName: 'Emily White', service: 'Balayage', staff: 'Amelia', date: '2024-07-29', time: '11:00 AM', status: 'confirmed', description: 'New client, referred by Susan.' },
  { id: '3', clientName: 'Jessica Green', service: 'Hydrating Facial', staff: 'Mia', date: '2024-07-29', time: '01:00 PM', status: 'pending', description: 'Follow-up on skin consultation.' },
  { id: '4', clientName: 'Sarah Blue', service: 'Cut & Blowdry', staff: 'Olivia', date: '2024-07-30', time: '02:00 PM', status: 'confirmed', description: 'Trim and style for a wedding.' },
  { id: '5', clientName: 'Chloe Brown', service: 'Gel Pedicure', staff: 'Benjamin', date: '2024-07-30', time: '03:00 PM', status: 'cancelled', description: 'Client cancelled, needs to reschedule.' },
];

export const mockStaff: Staff[] = [
  { id: '1', name: 'Olivia', role: 'Stylist', attendance: 'present', avatarUrl: staffImages.staff1 },
  { id: '2', name: 'Benjamin', role: 'Stylist', attendance: 'present', avatarUrl: staffImages.staff2 },
  { id: '3', name: 'Amelia', role: 'Manager', attendance: 'present', avatarUrl: staffImages.staff3 },
  { id: '4', name: 'Lucas', role: 'Receptionist', attendance: 'absent', avatarUrl: staffImages.staff4 },
  { id: '5', name: 'Mia', role: 'Assistant', attendance: 'present', avatarUrl: staffImages.staff5 },
];

export const mockServices: Service[] = [
  { id: '1', name: 'Classic Manicure', category: 'Nails', price: 35, duration: 45 },
  { id: '2', name: 'Balayage', category: 'Hair', price: 180, duration: 150 },
  { id: '3', name: 'Hydrating Facial', category: 'Skin', price: 90, duration: 60 },
  { id: '4', name: 'Cut & Blowdry', category: 'Hair', price: 75, duration: 60 },
  { id: '5', name: 'Gel Pedicure', category: 'Nails', price: 55, duration: 60 },
  { id: '6', name: 'Deep Tissue Massage', category: 'Other', price: 120, duration: 75 },
];

export const mockDailyRevenue: RevenueData[] = [
  { name: '9am', revenue: 150 },
  { name: '11am', revenue: 300 },
  { name: '1pm', revenue: 200 },
  { name: '3pm', revenue: 450 },
  { name: '5pm', revenue: 600 },
  { name: '7pm', revenue: 400 },
];

export const mockWeeklyRevenue: RevenueData[] = [
  { name: 'Mon', revenue: 1200 },
  { name: 'Tue', revenue: 1500 },
  { name: 'Wed', revenue: 1300 },
  { name: 'Thu', revenue: 1800 },
  { name: 'Fri', revenue: 2500 },
  { name: 'Sat', revenue: 3000 },
  { name: 'Sun', revenue: 900 },
];

export const mockMonthlyRevenue: RevenueData[] = [
  { name: 'Jan', revenue: 15000 },
  { name: 'Feb', revenue: 17000 },
  { name: 'Mar', revenue: 20000 },
  { name: 'Apr', revenue: 18000 },
  { name: 'May', revenue: 22000 },
  { name: 'Jun', revenue: 25000 },
];
