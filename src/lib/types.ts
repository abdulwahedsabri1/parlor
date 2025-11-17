
export type Appointment = {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  serviceId: string;
  staffId: string;
  appointmentDateTime: string; // ISO 8601 string
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  notes: string;
  paymentMethod?: 'Cash' | 'Card' | 'Other' | 'Online';
  source?: 'website' | 'dashboard';
  userId?: string; // ID of the user who booked
};

export type AttendanceRecord = {
  date: string; // ISO date string YYYY-MM-DD
  status: 'present' | 'absent';
};

export type Staff = {
  id: string;
  firstName: string;
  lastName: string;
  name: string; // Combination of first and last name
  role: 'Stylist' | 'Manager' | 'Receptionist' | 'Assistant' | 'Other';
  avatarUrl: string;
  attendance: AttendanceRecord[];
  email: string;
  contactNumber: string;
  serviceIds: string[];
  status: 'pending' | 'approved' | 'rejected';
};

export type Service = {
  id: string;
  name: string;
  category: 'Hair' | 'Nails' | 'Skin' | 'Other';
  price: number;
  duration: number; // in minutes
  description?: string;
  imageUrl?: string;
  pinned?: boolean;
};

export type RevenueData = {
  name: string;
  revenue: number;
  month?: number;
};

export type Revenue = {
  id: string;
  amount: number;
  date: string; // ISO string
  description?: string;
  appointmentId?: string;
};

export type User = {
  id: string;
  email: string;
  role: 'admin' | 'user';
  createdAt: string; // ISO string
  loyaltyPoints?: number;
  name?: string;
  firstName?: string;
  lastName?: string;
}

export type BusinessInfo = {
  id: string;
  name: string;
  address?: string;
  phoneNumber?: string;
  email?: string;
  websiteUrl?: string;
  logoUrl?: string;
  themeColor?: string;
  workingHours: {
    monday: string;
    tuesday: string;
    wednesday: string;
    thursday: string;
    friday: string;
    saturday: string;
    sunday: string;
  };
};

export type ContactMessage = {
    id: string;
    name: string;
    email: string;
    message: string;
    createdAt: string; // ISO string
};

export type CustomerTestimonial = {
    id: string;
    customerName: string;
    testimonialText: string;
    rating: number;
    customerImageUrl?: string;
};

export type LoyaltyPoints = {
    id: string;
    userId: string;
    points: number;
    lastUpdated: string; // ISO string
};

export type MembershipTier = {
    id: string;
    name: 'Silver' | 'Gold' | 'Platinum';
    minPoints: number;
    description: string;
    pointsMultiplier: number;
};

export type Offer = {
    id: string;
    name: string;
    description: string;
    pointsRequired?: number;
    tierRequired?: 'Silver' | 'Gold' | 'Platinum';
    isBirthdayOffer: boolean;
};
