import axios from 'axios';
import {
  Slot,
  BookingDetails,
  BookSlotRequest,
  BookSlotResponse,
  SlotFilters,
  AvailableSlotsResponse,
  ServiceRequirements,
  ApiError,
  BookingStatus,
} from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError: ApiError = {
      message: error.response?.data?.message || error.message || 'An error occurred',
      status: error.response?.status || 500,
      details: error.response?.data,
    };
    return Promise.reject(apiError);
  }
);

// Slots API
export const slotsApi = {
  /**
   * Get available slots with optional filtering
   */
  async getAvailableSlots(filters?: SlotFilters): Promise<AvailableSlotsResponse> {
    const params = new URLSearchParams();
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, String(value));
        }
      });
    }

    const response = await api.get(`/slots/available?${params.toString()}`);
    return response.data;
  },

  /**
   * Get all available service types
   */
  async getServiceTypes(): Promise<string[]> {
    const response = await api.get('/slots/service-types');
    return response.data;
  },

  /**
   * Get service requirements for a specific service type
   */
  async getServiceRequirements(serviceType?: string): Promise<ServiceRequirements[]> {
    const url = serviceType 
      ? `/slots/service-requirements?serviceType=${serviceType}`
      : '/slots/service-requirements';
    
    const response = await api.get(url);
    return Array.isArray(response.data) ? response.data : [response.data];
  },
};

// Bookings API
export const bookingsApi = {
  /**
   * Book a slot
   */
  async bookSlot(request: BookSlotRequest): Promise<BookSlotResponse> {
    const response = await api.post('/bookings/book', request);
    return response.data;
  },

  /**
   * Get booking details by ID
   */
  async getBookingDetails(bookingId: string): Promise<BookingDetails> {
    const response = await api.get(`/bookings/${bookingId}`);
    return response.data;
  },

  /**
   * Confirm a booking
   */
  async confirmBooking(bookingId: string): Promise<BookingDetails> {
    const response = await api.put(`/bookings/${bookingId}/confirm`);
    return response.data;
  },

  /**
   * Cancel a booking
   */
  async cancelBooking(bookingId: string): Promise<BookingDetails> {
    const response = await api.delete(`/bookings/${bookingId}/cancel`);
    return response.data;
  },

  /**
   * Get customer bookings
   */
  async getCustomerBookings(
    customerId: string, 
    status?: BookingStatus
  ): Promise<BookingDetails[]> {
    const params = status ? `?status=${status}` : '';
    const response = await api.get(`/bookings/customer/${customerId}${params}`);
    return response.data;
  },
};

// Health check API
export const healthApi = {
  /**
   * Check API health
   */
  async checkHealth(): Promise<any> {
    const response = await api.get('/health');
    return response.data;
  },
};

export { api };
export default api;
