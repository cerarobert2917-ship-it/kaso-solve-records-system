-- SQL Schema for Documents Table
-- Run this SQL to create the documents table

CREATE TABLE IF NOT EXISTS documents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    document_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    case_id INT,
    case_reference VARCHAR(50) DEFAULT NULL,
    date_uploaded TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('Pending Approval', 'For Revision', 'Finalized', 'Rejected', 'Voided') DEFAULT 'Pending Approval',
    FOREIGN KEY (case_id) REFERENCES cases(id) ON DELETE SET NULL,
    INDEX idx_case_id (case_id),
    INDEX idx_date_uploaded (date_uploaded)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Optional: Insert some sample data for testing
-- INSERT INTO documents (document_name, file_path, case_id) VALUES 
-- ('Barangay Complaint Form', 'doc_abc123.pdf', 1),
-- ('Witness Statement', 'doc_def456.jpg', 2),
-- ('Police Report Copy', 'doc_ghi789.png', NULL);