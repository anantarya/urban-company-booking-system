import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-800 text-white py-8 mt-auto">
      <div className="container mx-auto px-4">
        <div className="text-center">
          <h3 className="text-lg font-semibold mb-2">Urban Company Booking System</h3>
          <p className="text-gray-400 mb-4">
            Your trusted platform for professional home services
          </p>
          <p className="text-sm text-gray-500">
            © 2024 Urban Company Booking System. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
};

export default Footer;
