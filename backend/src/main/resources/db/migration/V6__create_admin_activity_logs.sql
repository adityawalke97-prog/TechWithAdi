-- =============================================================================
-- TechWithAdu - V6: Admin Activity Logs (Audit Trail)
-- Compatible with TiDB Cloud (Serverless / Dedicated) and MySQL 8+
-- =============================================================================

-- 10. Admin Activity Logs
CREATE TABLE IF NOT EXISTS admin_activity_logs (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NULL,
    action VARCHAR(80) NOT NULL,
    entity_type VARCHAR(60) NOT NULL,
    entity_id VARCHAR(80) NULL,
    details VARCHAR(1000) NULL,
    ip_address VARCHAR(64) NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT fk_activity_logs_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL,
    INDEX idx_activity_logs_user_date (user_id, created_at),
    INDEX idx_activity_logs_entity (entity_type, entity_id),
    INDEX idx_activity_logs_action (action)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
