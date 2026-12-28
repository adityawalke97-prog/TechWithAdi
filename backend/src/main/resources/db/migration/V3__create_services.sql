-- =============================================================================
-- TechWithAdu - V3: Freelance Services
-- Compatible with TiDB Cloud (Serverless / Dedicated) and MySQL 8+
-- =============================================================================

-- 6. Services
CREATE TABLE IF NOT EXISTS services (
    id BIGINT NOT NULL AUTO_INCREMENT,
    slug VARCHAR(120) NOT NULL,
    title VARCHAR(140) NOT NULL,
    description TEXT NOT NULL,
    benefits TEXT NULL,
    project_type VARCHAR(80) NOT NULL,
    starting_price DECIMAL(12, 2) NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    icon_key VARCHAR(40) NOT NULL DEFAULT 'layers',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    display_order INT NOT NULL DEFAULT 0,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uk_services_slug UNIQUE (slug),
    CONSTRAINT chk_services_starting_price CHECK (starting_price IS NULL OR starting_price >= 0),
    INDEX idx_services_active_order (is_active, display_order),
    INDEX idx_services_project_type (project_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
