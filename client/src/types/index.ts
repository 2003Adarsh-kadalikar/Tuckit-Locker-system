// ── Core domain types ──────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  mobile_number?: string;
  address?: string;
  aadhaar_number?: string;
  backup_person_name?: string;
  backup_person_phone?: string;
  profile_complete?: boolean;
}

export interface Locker {
  id: string;
  locker_code: string;
  location: string;
  status: 'available' | 'acquired' | 'occupied' | 'overdue';

  // Booking fields (present when not available)
  booking_id?: string;
  user_id?: string;
  duration_hours?: number;
  amount_paid?: number;
  start_time?: string;
  expiry_time?: string;
  booking_status?: string;
  is_open?: boolean;
  penalty_paid?: number;
  payment_id?: string;
  penalty_amount?: number;

  booked_by_name?: string;
  booked_by_email?: string;
}

export interface Booking {
  id: string;
  user_id: string;
  locker_id: string;
  duration_hours: number;
  amount_paid: number;
  start_time: string;
  expiry_time: string;
  status: 'active' | 'partial' | 'overdue' | 'completed';
  is_open: boolean;
  penalty_paid: number;
  payment_id: string;
  created_at: string;

  // Joined
  locker_code: string;
  location: string;
  locker_status: string;
  penalty_amount: number;
}

export interface PricingOption {
  hours: number;
  label: string;
  price: number;
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description: string;
  prefill?: { name?: string; email?: string };
  theme?: { color?: string };
  handler: (response: RazorpayResponse) => void;
  modal?: { ondismiss?: () => void };
}

export interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

// Extend window for Razorpay
declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => { open(): void };
  }
}
