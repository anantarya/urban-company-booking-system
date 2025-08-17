import React, { useState, useEffect } from 'react';
import { CustomerInfo as CustomerInfoType } from '../../types';
import { useBooking } from '../../contexts/BookingContext';
import { useToast } from '../../contexts/ToastContext';
import { generateUUID } from '../../utils/uuid';
import './CustomerInfo.css';

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
}

const CustomerInfo: React.FC = () => {
  const { setCustomer, state } = useBooking();
  const { addToast } = useToast();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });
  
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load existing customer data if available
  useEffect(() => {
    if (state.customer) {
      setFormData({
        name: state.customer.name || '',
        email: state.customer.email || '',
        phone: state.customer.phone || '',
      });
    }
  }, [state.customer]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Phone validation (optional but if provided, must be valid)
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    if (formData.phone && !phoneRegex.test(formData.phone.replace(/[\s\-\(\)]/g, ''))) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      addToast('Please fix the errors in the form', 'error');
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const customerInfo: CustomerInfoType = {
        id: state.customer?.id || generateUUID(), // Generate UUID if not existing
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim() || undefined,
      };

      setCustomer(customerInfo);
      addToast('Customer information saved successfully', 'success');
    } catch (error) {
      console.error('Failed to save customer info:', error);
      addToast('Failed to save customer information', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="customer-info">
      <div className="customer-info-header">
        <h2>Your Information</h2>
        <p>Please provide your contact details for the booking</p>
      </div>

      <div className="customer-info-content">
        <form onSubmit={handleSubmit} className="customer-form">
          <div className="form-group">
            <label htmlFor="name" className="form-label required">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              className={`form-control ${errors.name ? 'error' : ''}`}
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="Enter your full name"
              disabled={isSubmitting}
            />
            {errors.name && (
              <div className="form-error">{errors.name}</div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="email" className="form-label required">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              className={`form-control ${errors.email ? 'error' : ''}`}
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              placeholder="Enter your email address"
              disabled={isSubmitting}
            />
            {errors.email && (
              <div className="form-error">{errors.email}</div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="phone" className="form-label">
              Phone Number (Optional)
            </label>
            <input
              id="phone"
              type="tel"
              className={`form-control ${errors.phone ? 'error' : ''}`}
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              placeholder="Enter your phone number"
              disabled={isSubmitting}
            />
            {errors.phone && (
              <div className="form-error">{errors.phone}</div>
            )}
            <div className="form-help">
              We'll use this to contact you about your appointment
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="spinner spinner-sm"></span>
                Saving...
              </>
            ) : (
              'Save Information'
            )}
          </button>
        </form>

        {/* Selected Slot Summary */}
        {state.selectedSlot && (
          <div className="selected-slot-summary">
            <h3>Selected Service</h3>
            <div className="summary-card">
              <div className="summary-header">
                <span className="service-type">
                  {state.selectedSlot.serviceType.replace('_', ' ')}
                </span>
                <span className="service-price">${state.selectedSlot.price}</span>
              </div>
              <div className="summary-details">
                <p><strong>Provider:</strong> {state.selectedSlot.providerName}</p>
                <p><strong>Rating:</strong> ⭐ {state.selectedSlot.rating.toFixed(1)}</p>
                <p><strong>Duration:</strong> {state.selectedSlot.duration} hours</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerInfo;
