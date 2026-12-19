CREATE TABLE IF NOT EXISTS customers (
    customer_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    email VARCHAR(255),
    address VARCHAR(500)
);

CREATE TABLE IF NOT EXISTS vehicles (
    vehicle_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    customer_id BIGINT NOT NULL,
    registration_number VARCHAR(50) NOT NULL,
    make VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    vehicle_year INT NOT NULL,
    fuel_type VARCHAR(50),
    CONSTRAINT uq_vehicle_registration UNIQUE (registration_number),
    CONSTRAINT fk_vehicle_customer FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

CREATE TABLE IF NOT EXISTS technicians (
    technician_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    technician_code VARCHAR(50) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    skill_area VARCHAR(255),
    phone VARCHAR(50),
    availability_status VARCHAR(30) NOT NULL,
    CONSTRAINT uq_technician_code UNIQUE (technician_code)
);

CREATE TABLE IF NOT EXISTS service_bookings (
    booking_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    booking_number VARCHAR(50) NOT NULL,
    vehicle_id BIGINT NOT NULL,
    booking_date DATE NOT NULL,
    booking_status VARCHAR(30) NOT NULL,
    description VARCHAR(2000),
    CONSTRAINT uq_booking_number UNIQUE (booking_number),
    CONSTRAINT fk_booking_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(vehicle_id)
);

CREATE TABLE IF NOT EXISTS job_cards (
    job_card_id BIGINT PRIMARY KEY AUTO_INCREMENT,
    booking_id BIGINT NOT NULL,
    technician_id BIGINT NOT NULL,
    opened_date DATE NOT NULL,
    promised_date DATE,
    labour_estimate DECIMAL(12,2) NOT NULL,
    job_status VARCHAR(30) NOT NULL,
    completion_notes VARCHAR(2000),
    CONSTRAINT uq_job_card_booking UNIQUE (booking_id),
    CONSTRAINT fk_jobcard_booking FOREIGN KEY (booking_id) REFERENCES service_bookings(booking_id),
    CONSTRAINT fk_jobcard_technician FOREIGN KEY (technician_id) REFERENCES technicians(technician_id)
);
