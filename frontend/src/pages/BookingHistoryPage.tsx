import React from 'react';

const BookingHistoryPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Bookings</h1>
        
        <div className="card">
          <div className="card-body text-center py-16">
            <div className="mb-6">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📋</span>
              </div>
            </div>
            
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              Booking History Coming Soon
            </h2>
            
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              View, manage, and track all your service bookings in one place. 
              Cancel or reschedule appointments as needed.
            </p>
            
            <div className="space-y-4 max-w-md mx-auto text-left">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-sm">📅</span>
                </div>
                <span className="text-gray-700">View all upcoming bookings</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-sm">✏️</span>
                </div>
                <span className="text-gray-700">Reschedule appointments</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center">
                  <span className="text-sm">❌</span>
                </div>
                <span className="text-gray-700">Cancel bookings</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-yellow-100 rounded-full flex items-center justify-center">
                  <span className="text-sm">📞</span>
                </div>
                <span className="text-gray-700">Contact service providers</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingHistoryPage;
