-- =============================================================================
-- TechWithAdu - V5: Website Settings
-- Compatible with TiDB Cloud (Serverless / Dedicated) and MySQL 8+
-- Never store secrets, passwords, or API keys in this table.
-- =============================================================================

-- 9. Website Settings
CREATE TABLE IF NOT EXISTS website_settings (
    id BIGINT NOT NULL AUTO_INCREMENT,
    setting_key VARCHAR(100) NOT NULL,
    setting_value TEXT NOT NULL,
    setting_group VARCHAR(50) NOT NULL DEFAULT 'general',
    is_public BOOLEAN NOT NULL DEFAULT TRUE,
    updated_by BIGINT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT uk_website_settings_key UNIQUE (setting_key),
    CONSTRAINT fk_website_settings_user FOREIGN KEY (updated_by) REFERENCES users (id) ON DELETE SET NULL,
    INDEX idx_website_settings_group_public (setting_group, is_public),
    INDEX idx_website_settings_updated_by (updated_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
