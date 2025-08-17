// Booking-related types
export interface Slot {
  id: string;
  providerId: string;
  providerName: string;
  serviceType: string;
  startTime: string;
  endTime: string;
  price: number;
  rating: number;
  duration: number;
  isAvailable: boolean;
}

export interface BookingDetails {
  id: string;
  customer: CustomerInfo;
  provider: ProviderInfo;
  slot: SlotInfo;
  status: BookingStatus;
  totalAmount: number;
  bookedAt: string;
  confirmedAt?: string;
  cancelledAt?: string;
}

export interface CustomerInfo {
  id: string;
  name: string;
  email: string;
  phone?: string;
}

export interface ProviderInfo {
  id: string;
  name: string;
  serviceType: string;
  hourlyRate: number;
  rating: number;
}

export interface SlotInfo {
  id: string;
  startTime: string;
  endTime: string;
  price: number;
  duration: number;
}

export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

export enum ServiceType {
  ELECTRICIAN = 'electrician',
  CARPENTER = 'carpenter',
  CAR_WASHER = 'car_washer',
}

// API Request/Response types
export interface BookSlotRequest {
  slotId: string;
  customerId?: string;
  customer: {
    name: string;
    email: string;
    phone?: string;
  };
  serviceDetails?: any;
}

export interface BookSlotResponse {
  bookingId: string | null;
  status: 'success' | 'conflict' | 'unavailable';
  message: string;
  booking?: BookingDetails;
  alternativeSlots?: Slot[];
}

export interface SlotFilters {
  serviceType?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  location?: string;
  limit?: number;
  offset?: number;
}

export interface AvailableSlotsResponse {
  slots: Slot[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

// UI State types
export interface BookingFlowState {
  currentStep: BookingStep;
  selectedSlot: Slot | null;
  customer: CustomerInfo | null;
  booking: BookingDetails | null;
  serviceDetails: any;
}

export type BookingStep = 'slot-selection' | 'customer-info' | 'review' | 'confirmation';

// Error types
export interface ApiError {
  message: string;
  status: number;
  details?: any;
}

// WebSocket types
export interface WebSocketMessage {
  type: 'slot_unavailable' | 'slot_available' | 'booking_update';
  payload: any;
}

// Service requirements
export interface ServiceRequirements {
  serviceType: string;
  requirements: {
    minDuration: number;
    maxDuration: number;
    advanceBookingHours: number;
    cancellationPolicyHours: number;
  };
  estimatedDuration: number;
}
