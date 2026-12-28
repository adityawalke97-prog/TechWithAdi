-- =============================================================================
-- TechWithAdu - V4: Client Inquiries and Inquiry Status History
-- Compatible with TiDB Cloud (Serverless / Dedicated) and MySQL 8+
-- =============================================================================

-- 7. Inquiries
CREATE TABLE IF NOT EXISTS inquiries (
    id BIGINT NOT NULL AUTO_INCREMENT,
    reference_id VARCHAR(40) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    company_name VARCHAR(140) NULL,
    email VARCHAR(160) NOT NULL,
    whatsapp_number VARCHAR(30) NOT NULL,
    project_type VARCHAR(80) NOT NULL,
    budget VARCHAR(80) NOT NULL,
    estimated_budget_amount DECIMAL(12, 2) NULL,
    project_description TEXT NOT NULL,
    expected_deadline VARCHAR(100) NOT NULL,
    reference_website VARCHAR(500) NULL,
    status VARCHAR(25) NOT NULL DEFAULT 'PENDING',
    admin_note TEXT NULL,
    submission_hash VARCHAR(64) NOT NULL,
    client_ip VARCHAR(64) NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uk_inquiries_reference_id UNIQUE (reference_id),
    CONSTRAINT chk_inquiries_status CHECK (status IN ('PENDING', 'CONTACTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
    CONSTRAINT chk_inquiries_budget_amount CHECK (estimated_budget_amount IS NULL OR estimated_budget_amount >= 0),
    INDEX idx_inquiries_status_created (status, created_at),
    INDEX idx_inquiries_email (email),
    INDEX idx_inquiries_submission_hash (submission_hash),
    INDEX idx_inquiries_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Inquiry Status History
CREATE TABLE IF NOT EXISTS inquiry_status_history (
    id BIGINT NOT NULL AUTO_INCREMENT,
    inquiry_id BIGINT NOT NULL,
    changed_by BIGINT NULL,
    old_status VARCHAR(25) NULL,
    new_status VARCHAR(25) NOT NULL,
    note VARCHAR(500) NULL,
    changed_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT fk_inquiry_history_inquiry FOREIGN KEY (inquiry_id) REFERENCES inquiries (id) ON DELETE CASCADE,
    CONSTRAINT fk_inquiry_history_user FOREIGN KEY (changed_by) REFERENCES users (id) ON DELETE SET NULL,
    CONSTRAINT chk_history_old_status CHECK (old_status IS NULL OR old_status IN ('PENDING', 'CONTACTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
    CONSTRAINT chk_history_new_status CHECK (new_status IN ('PENDING', 'CONTACTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
    INDEX idx_inquiry_history_inquiry_date (inquiry_id, changed_at),
    INDEX idx_inquiry_history_changed_by (changed_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
