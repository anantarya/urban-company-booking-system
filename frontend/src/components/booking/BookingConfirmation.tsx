import React from 'react';
import { format } from 'date-fns';
import { useBooking } from '../../contexts/BookingContext';
import { Link } from 'react-router-dom';
import './BookingConfirmation.css';

const BookingConfirmation: React.FC = () => {
  const { state, resetFlow } = useBooking();

  const formatDateTime = (dateString: string) => {
    return format(new Date(dateString), 'EEEE, MMMM d, yyyy \'at\' h:mm a');
  };

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'status-pending',
      confirmed: 'status-confirmed',
      cancelled: 'status-cancelled',
      completed: 'status-completed',
    };
    return colors[status as keyof typeof colors] || 'status-pending';
  };

  const getStatusIcon = (status: string) => {
    const icons = {
      pending: '⏳',
      confirmed: '✅',
      cancelled: '❌',
      completed: '🎉',
    };
    return icons[status as keyof typeof icons] || '⏳';
  };

  const handleNewBooking = () => {
    resetFlow();
  };

  if (!state.booking) {
    return (
      <div className="booking-confirmation error-state">
        <div className="error-message">
          <h2>No Booking Found</h2>
          <p>We couldn't find your booking information.</p>
          <Link to="/booking" className="btn btn-primary">
            Start New Booking
          </Link>
        </div>
      </div>
    );
  }

  const booking = state.booking;

  return (
    <div className="booking-confirmation">
      <div className="confirmation-header">
        <div className="success-animation">
          <div className="success-circle">
            <div className="success-checkmark">✓</div>
          </div>
        </div>
        
        <h1>Booking Confirmed!</h1>
        <p>Your service appointment has been successfully booked</p>
        
        <div className={`booking-status ${getStatusColor(booking.status)}`}>
          <span className="status-icon">{getStatusIcon(booking.status)}</span>
          <span className="status-text">
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </span>
        </div>
      </div>

      <div className="confirmation-content">
        {/* Booking Summary Card */}
        <div className="booking-summary-card">
          <div className="booking-header">
            <h2>Booking Details</h2>
            <div className="booking-id">
              <span className="id-label">Booking ID:</span>
              <span className="id-value">{booking.id}</span>
            </div>
          </div>

          <div className="booking-info">
            {/* Service Information */}
            <div className="info-section">
              <h3>Service Information</h3>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">🔧 Service</span>
                  <span className="info-value">
                    {booking.provider.serviceType.replace('_', ' ')}
                  </span>
                </div>
                
                <div className="info-item">
                  <span className="info-label">👨‍🔧 Provider</span>
                  <span className="info-value">{booking.provider.name}</span>
                </div>
                
                <div className="info-item">
                  <span className="info-label">⭐ Rating</span>
                  <span className="info-value">{booking.provider.rating.toFixed(1)}</span>
                </div>
                
                <div className="info-item">
                  <span className="info-label">📅 Date & Time</span>
                  <span className="info-value">
                    {formatDateTime(booking.slot.startTime)}
                  </span>
                </div>
                
                <div className="info-item">
                  <span className="info-label">⏱️ Duration</span>
                  <span className="info-value">{booking.slot.duration} hours</span>
                </div>
                
                <div className="info-item">
                  <span className="info-label">💰 Total Amount</span>
                  <span className="info-value price">${booking.totalAmount}</span>
                </div>
              </div>
            </div>

            {/* Customer Information */}
            <div className="info-section">
              <h3>Your Information</h3>
              <div className="info-grid">
                <div className="info-item">
                  <span className="info-label">👤 Name</span>
                  <span className="info-value">{booking.customer.name}</span>
                </div>
                
                <div className="info-item">
                  <span className="info-label">📧 Email</span>
                  <span className="info-value">{booking.customer.email}</span>
                </div>
                
                {booking.customer.phone && (
                  <div className="info-item">
                    <span className="info-label">📱 Phone</span>
                    <span className="info-value">{booking.customer.phone}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="next-steps-card">
          <h3>What's Next?</h3>
          <div className="steps-list">
            <div className="step-item">
              <div className="step-icon">1</div>
              <div className="step-content">
                <h4>Confirmation Email</h4>
                <p>You'll receive a confirmation email with all the details shortly.</p>
              </div>
            </div>
            
            <div className="step-item">
              <div className="step-icon">2</div>
              <div className="step-content">
                <h4>Provider Contact</h4>
                <p>Your service provider will contact you 24 hours before the appointment.</p>
              </div>
            </div>
            
            <div className="step-item">
              <div className="step-icon">3</div>
              <div className="step-content">
                <h4>Service Day</h4>
                <p>Be available at the scheduled time for your service appointment.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Important Notes */}
        <div className="important-notes-card">
          <h3>Important Notes</h3>
          <div className="notes-list">
            <div className="note-item">
              <span className="note-icon">📝</span>
              <span>You can cancel or reschedule your booking up to 2 hours before the appointment.</span>
            </div>
            
            <div className="note-item">
              <span className="note-icon">💳</span>
              <span>Payment will be collected after the service is completed.</span>
            </div>
            
            <div className="note-item">
              <span className="note-icon">📞</span>
              <span>For any questions, contact our support team at support@urbancompany.com</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="confirmation-actions">
          <Link to="/bookings" className="btn btn-outline">
            View All Bookings
          </Link>
          
          <button 
            className="btn btn-primary"
            onClick={handleNewBooking}
          >
            Book Another Service
          </button>
          
          <Link to="/" className="btn btn-secondary">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmation;
