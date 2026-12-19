INSERT INTO customers (full_name, phone, email, address)
VALUES ('Ravi Kumar', '9876543210', 'ravi@example.com', 'Chennai');

INSERT INTO vehicles (customer_id, registration_number, make, model, vehicle_year, fuel_type)
VALUES (1, 'TN10AB1234', 'Maruti', 'Swift', 2022, 'Petrol');

INSERT INTO technicians (technician_code, full_name, skill_area, phone, availability_status)
VALUES ('TECH-001', 'Arun Singh', 'Engine repair', '9876501234', 'AVAILABLE');

INSERT INTO service_bookings (booking_number, vehicle_id, booking_date, booking_status, description)
VALUES ('BK-2026-001', 1, '2026-12-19', 'OPEN', 'Routine service');
