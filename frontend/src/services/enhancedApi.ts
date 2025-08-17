import { api, slotsApi, bookingsApi } from './api';
import { ApiError } from '../types';

// Retry configuration
interface RetryConfig {
  retries: number;
  delay: number;
  backoff: number;
}

const defaultRetryConfig: RetryConfig = {
  retries: 3,
  delay: 1000,
  backoff: 2,
};

// Retry utility function
async function withRetry<T>(
  fn: () => Promise<T>,
  config: RetryConfig = defaultRetryConfig
): Promise<T> {
  let lastError: Error;
  let delay = config.delay;

  for (let i = 0; i <= config.retries; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      // Don't retry on client errors (4xx)
      if (error instanceof Error && 'status' in error) {
        const apiError = error as ApiError;
        if (apiError.status >= 400 && apiError.status < 500) {
          throw error;
        }
      }

      // If this was the last retry, throw the error
      if (i === config.retries) {
        throw lastError;
      }

      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay));
      delay *= config.backoff;
    }
  }

  throw lastError!;
}

// Enhanced API wrapper with retry logic
export const enhancedApi = {
  // Slots API with retry
  slots: {
    async getAvailableSlots(...args: Parameters<typeof slotsApi.getAvailableSlots>) {
      return withRetry(() => slotsApi.getAvailableSlots(...args));
    },

    async getServiceTypes() {
      return withRetry(() => slotsApi.getServiceTypes());
    },

    async getServiceRequirements(...args: Parameters<typeof slotsApi.getServiceRequirements>) {
      return withRetry(() => slotsApi.getServiceRequirements(...args));
    },
  },

  // Bookings API with retry
  bookings: {
    async bookSlot(...args: Parameters<typeof bookingsApi.bookSlot>) {
      return withRetry(() => bookingsApi.bookSlot(...args));
    },

    async getBookingDetails(...args: Parameters<typeof bookingsApi.getBookingDetails>) {
      return withRetry(() => bookingsApi.getBookingDetails(...args));
    },

    async confirmBooking(...args: Parameters<typeof bookingsApi.confirmBooking>) {
      return withRetry(() => bookingsApi.confirmBooking(...args));
    },

    async cancelBooking(...args: Parameters<typeof bookingsApi.cancelBooking>) {
      return withRetry(() => bookingsApi.cancelBooking(...args));
    },

    async getCustomerBookings(...args: Parameters<typeof bookingsApi.getCustomerBookings>) {
      return withRetry(() => bookingsApi.getCustomerBookings(...args));
    },
  },
};

// Loading state manager
export class LoadingManager {
  private static instance: LoadingManager;
  private loadingStates: Map<string, boolean> = new Map();
  private callbacks: Set<(states: Record<string, boolean>) => void> = new Set();

  static getInstance(): LoadingManager {
    if (!LoadingManager.instance) {
      LoadingManager.instance = new LoadingManager();
    }
    return LoadingManager.instance;
  }

  setLoading(key: string, loading: boolean) {
    this.loadingStates.set(key, loading);
    this.notifyCallbacks();
  }

  isLoading(key: string): boolean {
    return this.loadingStates.get(key) || false;
  }

  subscribe(callback: (states: Record<string, boolean>) => void) {
    this.callbacks.add(callback);
    return () => this.callbacks.delete(callback);
  }

  private notifyCallbacks() {
    const states = Object.fromEntries(this.loadingStates.entries());
    this.callbacks.forEach(callback => callback(states));
  }
}

// Enhanced API calls with loading states
export function createApiWithLoading<T extends (...args: any[]) => Promise<any>>(
  apiCall: T,
  loadingKey: string
): T {
  return (async (...args: Parameters<T>) => {
    const loadingManager = LoadingManager.getInstance();
    
    try {
      loadingManager.setLoading(loadingKey, true);
      const result = await apiCall(...args);
      return result;
    } finally {
      loadingManager.setLoading(loadingKey, false);
    }
  }) as T;
}

// Pre-configured API calls with loading states
export const apiWithLoading = {
  slots: {
    getAvailableSlots: createApiWithLoading(
      enhancedApi.slots.getAvailableSlots,
      'slots-available'
    ),
    getServiceTypes: createApiWithLoading(
      enhancedApi.slots.getServiceTypes,
      'service-types'
    ),
    getServiceRequirements: createApiWithLoading(
      enhancedApi.slots.getServiceRequirements,
      'service-requirements'
    ),
  },
  bookings: {
    bookSlot: createApiWithLoading(
      enhancedApi.bookings.bookSlot,
      'book-slot'
    ),
    getBookingDetails: createApiWithLoading(
      enhancedApi.bookings.getBookingDetails,
      'booking-details'
    ),
    confirmBooking: createApiWithLoading(
      enhancedApi.bookings.confirmBooking,
      'confirm-booking'
    ),
    cancelBooking: createApiWithLoading(
      enhancedApi.bookings.cancelBooking,
      'cancel-booking'
    ),
    getCustomerBookings: createApiWithLoading(
      enhancedApi.bookings.getCustomerBookings,
      'customer-bookings'
    ),
  },
};
