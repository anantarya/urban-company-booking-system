import React, { useState } from 'react';
import { format } from 'date-fns';
import { useBooking } from '../../contexts/BookingContext';
import { useToast } from '../../contexts/ToastContext';
import { useLoading } from '../../hooks/useLoading';
import { apiWithLoading } from '../../services/enhancedApi';
import LoadingSpinner from '../LoadingSpinner';
import './BookingReview.css';

const BookingReview: React.FC = () => {
  const { state, setBooking, setCurrentStep } = useBooking();
  const { addToast } = useToast();
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const isBooking = useLoading('book-slot');

  const handleConfirmBooking = async () => {
    if (!agreedToTerms) {
      addToast('Please agree to the terms and conditions', 'warning');
      return;
    }

    if (!state.selectedSlot || !state.customer) {
      addToast('Missing booking information', 'error');
      return;
    }

    try {
      const bookingRequest = {
        slotId: state.selectedSlot.id,
        customerId: state.customer.id,
        customer: {
          name: state.customer.name,
          email: state.customer.email,
          phone: state.customer.phone,
        },
        serviceDetails: state.serviceDetails,
      };
      
      console.log('Booking request:', bookingRequest);
      console.log('Customer info:', state.customer);
      
      const response = await apiWithLoading.bookings.bookSlot(bookingRequest);

      if (response.status === 'success' && response.booking) {
        setBooking(response.booking);
        setCurrentStep('confirmation');
        addToast('Booking confirmed successfully!', 'success');
      } else {
        addToast(response.message, 'error');
        if (response.alternativeSlots && response.alternativeSlots.length > 0) {
          // Could show alternative slots here
          console.log('Alternative slots available:', response.alternativeSlots);
        }
      }
    } catch (error) {
      console.error('Booking failed:', error);
      addToast('Failed to confirm booking. Please try again.', 'error');
    }
  };

  const formatDateTime = (dateString: string) => {
    return format(new Date(dateString), 'EEEE, MMMM d, yyyy \'at\' h:mm a');
  };

  const calculateEstimatedTotal = () => {
    if (!state.selectedSlot) return 0;
    // In a real app, this might include taxes, fees, etc.
    return state.selectedSlot.price;
  };

  if (!state.selectedSlot || !state.customer) {
    return (
      <div className="booking-review error-state">
        <div className="error-message">
          <h2>Incomplete Booking Information</h2>
          <p>Please complete the previous steps to review your booking.</p>
          <button 
            className="btn btn-outline"
            onClick={() => setCurrentStep('slot-selection')}
          >
            Start Over
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-review">
      <div className="booking-review-header">
        <h2>Review Your Booking</h2>
        <p>Please review the details before confirming your appointment</p>
      </div>

      <div className="booking-review-content">
        <div className="review-sections">
          {/* Service Details */}
          <div className="review-section">
            <h3>Service Details</h3>
            <div className="service-card">
              <div className="service-header">
                <div className="service-info">
                  <h4>{state.selectedSlot.serviceType.replace('_', ' ')}</h4>
                  <p className="provider-name">{state.selectedSlot.providerName}</p>
                  <div className="provider-rating">
                    ⭐ {state.selectedSlot.rating.toFixed(1)} rating
                  </div>
                </div>
                <div className="service-price">
                  <span className="price-label">Price</span>
                  <span className="price-value">${state.selectedSlot.price}</span>
                </div>
              </div>
              
              <div className="service-details">
                <div className="detail-item">
                  <span className="detail-label">📅 Date & Time</span>
                  <span className="detail-value">
                    {formatDateTime(state.selectedSlot.startTime)}
                  </span>
                </div>
                
                <div className="detail-item">
                  <span className="detail-label">⏰ Duration</span>
                  <span className="detail-value">{state.selectedSlot.duration} hours</span>
                </div>
                
                <div className="detail-item">
                  <span className="detail-label">📍 Service Type</span>
                  <span className="detail-value service-badge">
                    {state.selectedSlot.serviceType.replace('_', ' ')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Customer Information */}
          <div className="review-section">
            <h3>Your Information</h3>
            <div className="customer-card">
              <div className="customer-details">
                <div className="detail-item">
                  <span className="detail-label">👤 Name</span>
                  <span className="detail-value">{state.customer.name}</span>
                </div>
                
                <div className="detail-item">
                  <span className="detail-label">📧 Email</span>
                  <span className="detail-value">{state.customer.email}</span>
                </div>
                
                {state.customer.phone && (
                  <div className="detail-item">
                    <span className="detail-label">📱 Phone</span>
                    <span className="detail-value">{state.customer.phone}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Pricing Summary */}
          <div className="review-section">
            <h3>Pricing Summary</h3>
            <div className="pricing-card">
              <div className="pricing-item">
                <span>Service Fee</span>
                <span>${state.selectedSlot.price}</span>
              </div>
              
              <div className="pricing-item">
                <span>Platform Fee</span>
                <span>$0.00</span>
              </div>
              
              <div className="pricing-divider"></div>
              
              <div className="pricing-item total">
                <span>Total Amount</span>
                <span>${calculateEstimatedTotal()}</span>
              </div>
            </div>
          </div>

          {/* Terms and Conditions */}
          <div className="review-section">
            <div className="terms-section">
              <label className="terms-checkbox">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                />
                <span className="checkmark"></span>
                <span className="terms-text">
                  I agree to the{' '}
                  <a href="#" className="terms-link">Terms and Conditions</a>{' '}
                  and{' '}
                  <a href="#" className="terms-link">Cancellation Policy</a>
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="review-actions">
          <button
            className="btn btn-secondary"
            onClick={() => setCurrentStep('customer-info')}
            disabled={isBooking}
          >
            Back to Edit Info
          </button>
          
          <button
            className="btn btn-primary btn-lg"
            onClick={handleConfirmBooking}
            disabled={!agreedToTerms || isBooking}
          >
            {isBooking ? (
              <>
                <LoadingSpinner size="sm" />
                Confirming...
              </>
            ) : (
              `Confirm Booking - $${calculateEstimatedTotal()}`
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingReview;
