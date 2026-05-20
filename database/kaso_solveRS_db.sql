CREATE DATABASE IF NOT EXISTS kaso_solve_db;
USE kaso_solve_db;

CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

DROP TABLE IF EXISTS hearing_schedules;
DROP TABLE IF EXISTS cases;
DROP TABLE IF EXISTS lupon_members;

CREATE TABLE cases (
    id INT AUTO_INCREMENT PRIMARY KEY,
    case_number VARCHAR(50) NOT NULL UNIQUE,
    complainant_name VARCHAR(150) NOT NULL,
    complainant_address TEXT,
    offender_name VARCHAR(150) NOT NULL,
    offender_address TEXT,
    complaint_type VARCHAR(100) NOT NULL,
    date_filed DATE NOT NULL,
    status ENUM('Pending', 'Settled', 'Unsettled') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE lupon_members (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    position VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE hearing_schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    case_id INT NOT NULL,
    lupon_id INT,
    hearing_date DATE NOT NULL,
    time TIME NOT NULL,
    hearing_type VARCHAR(100) NOT NULL,
    hearing_phase VARCHAR(50) DEFAULT 'First Hearing',
    status ENUM('Scheduled', 'Completed', 'Cancelled', 'Rescheduled') DEFAULT 'Scheduled',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE,
    FOREIGN KEY (lupon_id) REFERENCES lupon_members(id) ON DELETE SET NULL
);

CREATE TABLE witnesses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    case_id INT NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    address TEXT,
    statement TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE CASCADE
);

-- Insert dummy data
INSERT INTO cases (case_number, complainant_name, complainant_address, offender_name, offender_address, complaint_type, date_filed, status) VALUES 
('2026-001', 'Robert Cera', 'Brgy. 1', 'Pedro Santos', 'Brgy. 2', 'Noise Complaint', '2026-03-08', 'Settled'),
('2026-002', 'Juan Dela Cruz', 'Brgy. 3', 'Maria Clara', 'Brgy. 4', 'Property Dispute', '2026-03-10', 'Pending'),
('2026-003', 'Justine Targaryen', 'Brgy. 5', 'Ejay Tarly', 'Brgy. 6', 'Verbal Altercation', '2026-03-18', 'Unsettled');

INSERT INTO lupon_members (full_name, position) VALUES 
('Alice Lopez', 'Chairman'),
('Ned Stark', 'Member'),
('Jon Snow', 'Member');

INSERT INTO hearing_schedules (case_id, lupon_id, hearing_date, time, hearing_type, status) VALUES 
(1, 1, '2026-03-09', '09:00:00', 'First Hearing', 'Completed'),
(2, 2, '2026-03-12', '14:00:00', 'First Hearing', 'Scheduled'),
(3, 3, '2026-03-20', '11:00:00', 'Second Hearing', 'Scheduled');
