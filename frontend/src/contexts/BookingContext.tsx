import React, { createContext, useContext, useReducer, useCallback, ReactNode } from 'react';
import { 
  BookingFlowState, 
  BookingStep, 
  Slot, 
  CustomerInfo, 
  BookingDetails 
} from '../types';

// Action types
type BookingAction =
  | { type: 'SET_CURRENT_STEP'; payload: BookingStep }
  | { type: 'SET_SELECTED_SLOT'; payload: Slot | null }
  | { type: 'SET_CUSTOMER'; payload: CustomerInfo | null }
  | { type: 'SET_BOOKING'; payload: BookingDetails | null }
  | { type: 'SET_SERVICE_DETAILS'; payload: any }
  | { type: 'RESET_FLOW' }
  | { type: 'NEXT_STEP' }
  | { type: 'PREVIOUS_STEP' };

// Initial state
const initialState: BookingFlowState = {
  currentStep: 'slot-selection',
  selectedSlot: null,
  customer: null,
  booking: null,
  serviceDetails: {},
};

// Reducer
function bookingReducer(state: BookingFlowState, action: BookingAction): BookingFlowState {
  switch (action.type) {
    case 'SET_CURRENT_STEP':
      return { ...state, currentStep: action.payload };
      
    case 'SET_SELECTED_SLOT':
      return { ...state, selectedSlot: action.payload };
      
    case 'SET_CUSTOMER':
      return { ...state, customer: action.payload };
      
    case 'SET_BOOKING':
      return { ...state, booking: action.payload };
      
    case 'SET_SERVICE_DETAILS':
      return { ...state, serviceDetails: action.payload };
      
    case 'RESET_FLOW':
      return { ...initialState };
      
    case 'NEXT_STEP': {
      const steps: BookingStep[] = ['slot-selection', 'customer-info', 'review', 'confirmation'];
      const currentIndex = steps.indexOf(state.currentStep);
      const nextIndex = Math.min(currentIndex + 1, steps.length - 1);
      return { ...state, currentStep: steps[nextIndex] };
    }
    
    case 'PREVIOUS_STEP': {
      const steps: BookingStep[] = ['slot-selection', 'customer-info', 'review', 'confirmation'];
      const currentIndex = steps.indexOf(state.currentStep);
      const prevIndex = Math.max(currentIndex - 1, 0);
      return { ...state, currentStep: steps[prevIndex] };
    }
    
    default:
      return state;
  }
}

// Context type
interface BookingContextType {
  state: BookingFlowState;
  dispatch: React.Dispatch<BookingAction>;
  // Convenience methods
  setCurrentStep: (step: BookingStep) => void;
  setSelectedSlot: (slot: Slot | null) => void;
  setCustomer: (customer: CustomerInfo | null) => void;
  setBooking: (booking: BookingDetails | null) => void;
  setServiceDetails: (details: any) => void;
  nextStep: () => void;
  previousStep: () => void;
  resetFlow: () => void;
  // Computed properties
  canProceed: boolean;
  isFirstStep: boolean;
  isLastStep: boolean;
}

// Create context
const BookingContext = createContext<BookingContextType | null>(null);

// Provider component
interface BookingProviderProps {
  children: ReactNode;
}

export function BookingProvider({ children }: BookingProviderProps) {
  const [state, dispatch] = useReducer(bookingReducer, initialState);

  // Convenience methods
  const setCurrentStep = useCallback((step: BookingStep) => {
    dispatch({ type: 'SET_CURRENT_STEP', payload: step });
  }, []);

  const setSelectedSlot = useCallback((slot: Slot | null) => {
    dispatch({ type: 'SET_SELECTED_SLOT', payload: slot });
  }, []);

  const setCustomer = useCallback((customer: CustomerInfo | null) => {
    dispatch({ type: 'SET_CUSTOMER', payload: customer });
  }, []);

  const setBooking = useCallback((booking: BookingDetails | null) => {
    dispatch({ type: 'SET_BOOKING', payload: booking });
  }, []);

  const setServiceDetails = useCallback((details: any) => {
    dispatch({ type: 'SET_SERVICE_DETAILS', payload: details });
  }, []);

  const nextStep = useCallback(() => {
    dispatch({ type: 'NEXT_STEP' });
  }, []);

  const previousStep = useCallback(() => {
    dispatch({ type: 'PREVIOUS_STEP' });
  }, []);

  const resetFlow = useCallback(() => {
    dispatch({ type: 'RESET_FLOW' });
  }, []);

  // Computed properties
  const canProceed = (() => {
    switch (state.currentStep) {
      case 'slot-selection':
        return !!state.selectedSlot;
      case 'customer-info':
        return !!state.customer;
      case 'review':
        return !!state.selectedSlot && !!state.customer;
      case 'confirmation':
        return !!state.booking;
      default:
        return false;
    }
  })();

  const steps: BookingStep[] = ['slot-selection', 'customer-info', 'review', 'confirmation'];
  const currentIndex = steps.indexOf(state.currentStep);
  const isFirstStep = currentIndex === 0;
  const isLastStep = currentIndex === steps.length - 1;

  const value: BookingContextType = {
    state,
    dispatch,
    setCurrentStep,
    setSelectedSlot,
    setCustomer,
    setBooking,
    setServiceDetails,
    nextStep,
    previousStep,
    resetFlow,
    canProceed,
    isFirstStep,
    isLastStep,
  };

  return (
    <BookingContext.Provider value={value}>
      {children}
    </BookingContext.Provider>
  );
}

// Hook to use booking context
export function useBooking(): BookingContextType {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return context;
}

export { BookingContext };
