import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { BookingProvider } from './contexts/BookingContext';
import { ToastProvider } from './contexts/ToastContext';
import HomePage from './pages/HomePage';
import BookingPage from './pages/BookingPage';
import BookingHistoryPage from './pages/BookingHistoryPage';
import Header from './components/Header';
import Footer from './components/Footer';
import ToastContainer from './components/Toast';
import './App.css';

function App() {
  return (
    <Router>
      <ToastProvider>
        <BookingProvider>
          <div className="app">
            <Header />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/booking" element={<BookingPage />} />
                <Route path="/bookings" element={<BookingHistoryPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
            <ToastContainer />
          </div>
        </BookingProvider>
      </ToastProvider>
    </Router>
  );
}

export default App;
