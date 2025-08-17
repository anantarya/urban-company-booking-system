import React from "react";
import { Link, useLocation } from "react-router-dom";

const Header: React.FC = () => {
  const location = useLocation();

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-10">
          <Link
            to="/"
            className="text-2xl font-bold text-blue-600 hover:text-blue-700"
          >
            Urban Company
          </Link>

          <nav
            className="flex space-x-6 gap-10"
            style={{
              gap: "10px",
              padding: "4px",
              alignItems: "center",
            }}
          >
            <Link
              to="/"
              className={`font-medium transition-colors ${
                location.pathname === "/"
                  ? "text-blue-600"
                  : "text-gray-600 hover:text-gray-900"
              }`}
              style={{
                background: "white",
                padding: "4px 6px",
                borderRadius: "12px",
              }}
            >
              Home
            </Link>
            <Link
              to="/booking"
              className={`font-medium transition-colors ${
                location.pathname === "/booking"
                  ? "text-blue-600"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Book Service
            </Link>
            <Link
              to="/bookings"
              className={`font-medium transition-colors ${
                location.pathname === "/bookings"
                  ? "text-blue-600"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              My Bookings
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
