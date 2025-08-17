import React from 'react';
import { Link } from 'react-router-dom';

const HomePage: React.FC = () => {
  const services = [
    {
      type: 'electrician',
      title: 'Electrician Services',
      description: 'Professional electrical repairs and installations',
      features: ['Wiring & Repairs', 'Installation', 'Emergency Services'],
    },
    {
      type: 'carpenter',
      title: 'Carpenter Services', 
      description: 'Custom woodwork and furniture repairs',
      features: ['Furniture Repair', 'Custom Work', 'Installation'],
    },
    {
      type: 'car_washer',
      title: 'Car Wash Services',
      description: 'Professional car cleaning and detailing',
      features: ['Basic Wash', 'Premium Clean', 'Full Detailing'],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Professional Home Services
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Book trusted professionals for all your home service needs. 
          Fast, reliable, and affordable services at your doorstep.
        </p>
        <Link 
          to="/booking" 
          className="btn btn-primary btn-lg inline-flex items-center"
        >
          Book a Service Now
        </Link>
      </section>

      {/* Services Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Our Services
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((service) => (
            <div key={service.type} className="card hover:shadow-lg transition-shadow">
              <div className="card-body text-center">
                <h3 className="text-xl font-semibold mb-4 text-gray-900">
                  {service.title}
                </h3>
                <p className="text-gray-600 mb-6">
                  {service.description}
                </p>
                <ul className="space-y-2 mb-6">
                  {service.features.map((feature, index) => (
                    <li key={index} className="text-sm text-gray-700 flex items-center justify-center">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link 
                  to={`/booking?service=${service.type}`}
                  className="btn btn-outline w-full"
                >
                  Book {service.title}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Why Choose Us?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">⚡</span>
              </div>
              <h3 className="text-lg font-semibold mb-2">Fast Booking</h3>
              <p className="text-gray-600 text-sm">
                Book services in minutes with our easy-to-use platform
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">✅</span>
              </div>
              <h3 className="text-lg font-semibold mb-2">Trusted Professionals</h3>
              <p className="text-gray-600 text-sm">
                All our service providers are verified and highly rated
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">💰</span>
              </div>
              <h3 className="text-lg font-semibold mb-2">Transparent Pricing</h3>
              <p className="text-gray-600 text-sm">
                No hidden fees. See exactly what you'll pay upfront
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🛡️</span>
              </div>
              <h3 className="text-lg font-semibold mb-2">Quality Guarantee</h3>
              <p className="text-gray-600 text-sm">
                100% satisfaction guaranteed or your money back
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
