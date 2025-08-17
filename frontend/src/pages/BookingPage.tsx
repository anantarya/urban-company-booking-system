import React from 'react';
import { useBooking } from '../contexts/BookingContext';
import SlotSelection from '../components/booking/SlotSelection';
import CustomerInfo from '../components/booking/CustomerInfo';
import BookingReview from '../components/booking/BookingReview';
import BookingConfirmation from '../components/booking/BookingConfirmation';
import './BookingPage.css';

const BookingPage: React.FC = () => {
  const { state, previousStep, nextStep, canProceed, isFirstStep, isLastStep } = useBooking();

  const renderCurrentStep = () => {
    switch (state.currentStep) {
      case 'slot-selection':
        return <SlotSelection />;
      case 'customer-info':
        return <CustomerInfo />;
      case 'review':
        return <BookingReview />;
      case 'confirmation':
        return <BookingConfirmation />;
      default:
        return <SlotSelection />;
    }
  };

  const getStepNumber = (step: string) => {
    const steps = ['slot-selection', 'customer-info', 'review', 'confirmation'];
    return steps.indexOf(step) + 1;
  };

  const getStepTitle = (step: string) => {
    const titles = {
      'slot-selection': 'Select Slot',
      'customer-info': 'Your Info',
      'review': 'Review',
      'confirmation': 'Confirmation'
    };
    return titles[step as keyof typeof titles] || 'Step';
  };

  const isStepCompleted = (step: string) => {
    const steps = ['slot-selection', 'customer-info', 'review', 'confirmation'];
    const currentIndex = steps.indexOf(state.currentStep);
    const stepIndex = steps.indexOf(step);
    return stepIndex < currentIndex;
  };

  const isStepActive = (step: string) => {
    return state.currentStep === step;
  };

  return (
    <div className="booking-page">
      <div className="container mx-auto px-4 py-8">
        {/* Progress Indicator */}
        {state.currentStep !== 'confirmation' && (
          <div className="progress-indicator">
            <div className="steps-container">
              {['slot-selection', 'customer-info', 'review'].map((step, index) => (
                <div key={step} className="step-indicator">
                  <div className={`step-circle ${
                    isStepCompleted(step) ? 'completed' : 
                    isStepActive(step) ? 'active' : 'pending'
                  }`}>
                    {isStepCompleted(step) ? '✓' : getStepNumber(step)}
                  </div>
                  <span className={`step-label ${
                    isStepActive(step) ? 'active' : ''
                  }`}>
                    {getStepTitle(step)}
                  </span>
                  
                  {index < 2 && (
                    <div className={`step-connector ${
                      isStepCompleted(['slot-selection', 'customer-info', 'review'][index + 1]) ? 'completed' : ''
                    }`}></div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step Content */}
        <div className="step-content">
          {renderCurrentStep()}
        </div>

        {/* Navigation Buttons */}
        {state.currentStep !== 'confirmation' && (
          <div className="booking-navigation">
            <div className="nav-container">
              <button
                className="btn btn-outline"
                onClick={previousStep}
                disabled={isFirstStep}
              >
                ← Previous
              </button>
              
              <div className="nav-info">
                <span className="step-progress">
                  Step {getStepNumber(state.currentStep)} of 3
                </span>
              </div>
              
              <button
                className="btn btn-primary"
                onClick={nextStep}
                disabled={!canProceed || isLastStep || state.currentStep === 'review'}
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingPage;
