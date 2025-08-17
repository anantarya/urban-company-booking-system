-- Urban Company Booking System - Sample Data
-- Run this script to populate the database with sample data for testing

-- Clear existing data (in proper order to handle foreign keys)
DELETE FROM bookings;
DELETE FROM slots;
DELETE FROM service_providers;
DELETE FROM users;

-- Insert sample users
INSERT INTO users (id, email, name, phone, userType, createdAt) VALUES
-- Customers
('550e8400-e29b-41d4-a716-446655440001', 'john.doe@email.com', 'John Doe', '+1234567890', 'customer', NOW()),
('550e8400-e29b-41d4-a716-446655440002', 'jane.smith@email.com', 'Jane Smith', '+1234567891', 'customer', NOW()),
('550e8400-e29b-41d4-a716-446655440003', 'bob.wilson@email.com', 'Bob Wilson', '+1234567892', 'customer', NOW()),

-- Service Providers
('550e8400-e29b-41d4-a716-446655440011', 'mike.electrician@email.com', 'Mike Johnson', '+1234567901', 'provider', NOW()),
('550e8400-e29b-41d4-a716-446655440012', 'sarah.carpenter@email.com', 'Sarah Davis', '+1234567902', 'provider', NOW()),
('550e8400-e29b-41d4-a716-446655440013', 'alex.carwash@email.com', 'Alex Brown', '+1234567903', 'provider', NOW()),
('550e8400-e29b-41d4-a716-446655440014', 'emma.electrician@email.com', 'Emma Wilson', '+1234567904', 'provider', NOW()),
('550e8400-e29b-41d4-a716-446655440015', 'david.carpenter@email.com', 'David Miller', '+1234567905', 'provider', NOW());

-- Insert service providers
INSERT INTO service_providers (id, userId, serviceType, hourlyRate, rating, isActive, createdAt) VALUES
('550e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440011', 'electrician', 75.00, 4.8, true, NOW()),
('550e8400-e29b-41d4-a716-446655440022', '550e8400-e29b-41d4-a716-446655440012', 'carpenter', 65.00, 4.9, true, NOW()),
('550e8400-e29b-41d4-a716-446655440023', '550e8400-e29b-41d4-a716-446655440013', 'car_washer', 25.00, 4.5, true, NOW()),
('550e8400-e29b-41d4-a716-446655440024', '550e8400-e29b-41d4-a716-446655440014', 'electrician', 80.00, 4.7, true, NOW()),
('550e8400-e29b-41d4-a716-446655440025', '550e8400-e29b-41d4-a716-446655440015', 'carpenter', 70.00, 4.6, true, NOW());

-- Insert available slots for the next few days
INSERT INTO slots (id, providerId, startTime, endTime, price, isAvailable, createdAt) VALUES
-- Mike Johnson (Electrician) - Tomorrow
('550e8400-e29b-41d4-a716-446655440031', '550e8400-e29b-41d4-a716-446655440021', 
 DATE_ADD(DATE_ADD(CURDATE(), INTERVAL 1 DAY), INTERVAL 9 HOUR), 
 DATE_ADD(DATE_ADD(CURDATE(), INTERVAL 1 DAY), INTERVAL 11 HOUR), 150.00, true, NOW()),
('550e8400-e29b-41d4-a716-446655440032', '550e8400-e29b-41d4-a716-446655440021', 
 DATE_ADD(DATE_ADD(CURDATE(), INTERVAL 1 DAY), INTERVAL 14 HOUR), 
 DATE_ADD(DATE_ADD(CURDATE(), INTERVAL 1 DAY), INTERVAL 17 HOUR), 225.00, true, NOW()),

-- Sarah Davis (Carpenter) - Tomorrow
('550e8400-e29b-41d4-a716-446655440033', '550e8400-e29b-41d4-a716-446655440022', 
 DATE_ADD(DATE_ADD(CURDATE(), INTERVAL 1 DAY), INTERVAL 8 HOUR), 
 DATE_ADD(DATE_ADD(CURDATE(), INTERVAL 1 DAY), INTERVAL 12 HOUR), 260.00, true, NOW()),
('550e8400-e29b-41d4-a716-446655440034', '550e8400-e29b-41d4-a716-446655440022', 
 DATE_ADD(DATE_ADD(CURDATE(), INTERVAL 1 DAY), INTERVAL 13 HOUR), 
 DATE_ADD(DATE_ADD(CURDATE(), INTERVAL 1 DAY), INTERVAL 16 HOUR), 195.00, true, NOW()),

-- Alex Brown (Car Washer) - Tomorrow
('550e8400-e29b-41d4-a716-446655440035', '550e8400-e29b-41d4-a716-446655440023', 
 DATE_ADD(DATE_ADD(CURDATE(), INTERVAL 1 DAY), INTERVAL 10 HOUR), 
 DATE_ADD(DATE_ADD(CURDATE(), INTERVAL 1 DAY), INTERVAL 11 HOUR), 25.00, true, NOW()),
('550e8400-e29b-41d4-a716-446655440036', '550e8400-e29b-41d4-a716-446655440023', 
 TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 1 DAY), '15:00:00'), 
 TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 1 DAY), '16:30:00'), 35.00, true, NOW()),

-- Emma Wilson (Electrician) - Day after tomorrow
('550e8400-e29b-41d4-a716-446655440037', '550e8400-e29b-41d4-a716-446655440024', 
 DATE_ADD(DATE_ADD(CURDATE(), INTERVAL 2 DAY), INTERVAL 10 HOUR), 
 DATE_ADD(DATE_ADD(CURDATE(), INTERVAL 2 DAY), INTERVAL 13 HOUR), 240.00, true, NOW()),

-- David Miller (Carpenter) - Day after tomorrow
('550e8400-e29b-41d4-a716-446655440038', '550e8400-e29b-41d4-a716-446655440025', 
 DATE_ADD(DATE_ADD(CURDATE(), INTERVAL 2 DAY), INTERVAL 9 HOUR), 
 DATE_ADD(DATE_ADD(CURDATE(), INTERVAL 2 DAY), INTERVAL 13 HOUR), 280.00, true, NOW()),

-- More slots for next week
('550e8400-e29b-41d4-a716-446655440039', '550e8400-e29b-41d4-a716-446655440021', 
 DATE_ADD(DATE_ADD(CURDATE(), INTERVAL 3 DAY), INTERVAL 9 HOUR), 
 DATE_ADD(DATE_ADD(CURDATE(), INTERVAL 3 DAY), INTERVAL 11 HOUR), 150.00, true, NOW()),
('550e8400-e29b-41d4-a716-446655440040', '550e8400-e29b-41d4-a716-446655440023', 
 DATE_ADD(DATE_ADD(CURDATE(), INTERVAL 3 DAY), INTERVAL 14 HOUR), 
 DATE_ADD(DATE_ADD(CURDATE(), INTERVAL 3 DAY), INTERVAL 15 HOUR), 25.00, true, NOW());

-- Insert some sample bookings
INSERT INTO bookings (id, customerId, slotId, status, totalAmount, bookedAt) VALUES
('550e8400-e29b-41d4-a716-446655440051', '550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440031', 'confirmed', 150.00, DATE_SUB(NOW(), INTERVAL 2 HOUR)),
('550e8400-e29b-41d4-a716-446655440052', '550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440033', 'pending', 260.00, DATE_SUB(NOW(), INTERVAL 1 HOUR));

-- Update booked slots to unavailable
UPDATE slots SET isAvailable = false WHERE id IN (
  '550e8400-e29b-41d4-a716-446655440031',
  '550e8400-e29b-41d4-a716-446655440033'
);

-- Show summary of inserted data
SELECT 'Users' as table_name, COUNT(*) as count FROM users
UNION ALL
SELECT 'Service Providers', COUNT(*) FROM service_providers
UNION ALL
SELECT 'Available Slots', COUNT(*) FROM slots WHERE isAvailable = true
UNION ALL
SELECT 'Total Slots', COUNT(*) FROM slots
UNION ALL
SELECT 'Bookings', COUNT(*) FROM bookings;
