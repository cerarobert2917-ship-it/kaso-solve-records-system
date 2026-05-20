-- Add status column to documents table if it doesn't exist
ALTER TABLE documents 
ADD COLUMN IF NOT EXISTS status ENUM('Pending Approval', 'For Revision', 'Finalized', 'Rejected', 'Voided') DEFAULT 'Pending Approval';

-- Update existing documents to have a default status if NULL
UPDATE documents SET status = 'Pending Approval' WHERE status IS NULL;