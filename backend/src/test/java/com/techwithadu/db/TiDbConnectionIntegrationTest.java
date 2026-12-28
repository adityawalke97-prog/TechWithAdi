package com.techwithadu.db;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.zaxxer.hikari.HikariDataSource;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import javax.sql.DataSource;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

/**
 * Live integration test suite for TiDB Cloud (MySQL-compatible) connectivity,
 * HikariCP pooling, Flyway migrations, schema presence, CRUD operations, and constraints.
 *
 * Runs only when TIDB_HOST is set in the environment so builds never fail when credentials
 * are absent. Every write test is @Transactional and automatically rolled back.
 */
@SpringBootTest
@EnabledIfEnvironmentVariable(named = "TIDB_HOST", matches = ".+")
class TiDbConnectionIntegrationTest {

    private static final List<String> EXPECTED_TABLES = List.of(
            "roles",
            "users",
            "user_roles",
            "projects",
            "project_images",
            "services",
            "inquiries",
            "inquiry_status_history",
            "website_settings",
            "admin_activity_logs"
    );

    @Autowired
    private DataSource dataSource;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Test
    void shouldConnectToTiDbCloudWithHikariPoolAndTls() throws Exception {
        assertThat(dataSource).isInstanceOf(HikariDataSource.class);
        HikariDataSource hikari = (HikariDataSource) dataSource;
        assertThat(hikari.getPoolName()).isEqualTo("TechWithAduHikariPool");
        assertThat(hikari.isRunning()).isTrue();

        try (Connection connection = dataSource.getConnection()) {
            DatabaseMetaData meta = connection.getMetaData();
            assertThat(connection.isValid(5)).isTrue();
            assertThat(meta.getDatabaseProductName()).isNotBlank();
            assertThat(connection.getCatalog()).isEqualTo(
                    System.getenv().getOrDefault("TIDB_DATABASE", "techwithadu_db")
            );
        }

        List<Map<String, Object>> sslRows = jdbcTemplate.queryForList("SHOW STATUS LIKE 'Ssl_cipher'");
        assertThat(sslRows).isNotEmpty();
        Object cipher = sslRows.get(0).get("Value");
        assertThat(cipher).isNotNull();
        assertThat(cipher.toString()).isNotBlank();
    }

    @Test
    void shouldApplyAllSixFlywayMigrationsAndCreateExpectedTables() {
        List<String> versions = jdbcTemplate.queryForList(
                "SELECT version FROM flyway_schema_history WHERE success = TRUE AND version IS NOT NULL ORDER BY installed_rank",
                String.class
        );
        assertThat(versions).contains("1", "2", "3", "4", "5", "6");

        List<String> tables = jdbcTemplate.queryForList(
                "SELECT table_name FROM information_schema.tables WHERE table_schema = DATABASE()",
                String.class
        );
        assertThat(tables.stream().map(String::toLowerCase).toList())
                .containsAll(EXPECTED_TABLES);
    }

    @Test
    @Transactional
    void shouldSupportCrudOnServicesAndRollbackCleanly() {
        String slug = "integration-check-" + UUID.randomUUID().toString().substring(0, 8);

        int inserted = jdbcTemplate.update(
                "INSERT INTO services (slug, title, description, project_type, starting_price, currency, is_active, display_order) "
                        + "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                slug, "Connectivity Check", "Temporary rolled-back verification row.",
                "Other", 0.00, "INR", true, 999
        );
        assertThat(inserted).isEqualTo(1);

        String title = jdbcTemplate.queryForObject(
                "SELECT title FROM services WHERE slug = ?", String.class, slug
        );
        assertThat(title).isEqualTo("Connectivity Check");

        int updated = jdbcTemplate.update(
                "UPDATE services SET title = ? WHERE slug = ?",
                "Connectivity Check Updated", slug
        );
        assertThat(updated).isEqualTo(1);

        String updatedTitle = jdbcTemplate.queryForObject(
                "SELECT title FROM services WHERE slug = ?", String.class, slug
        );
        assertThat(updatedTitle).isEqualTo("Connectivity Check Updated");

        int deleted = jdbcTemplate.update("DELETE FROM services WHERE slug = ?", slug);
        assertThat(deleted).isEqualTo(1);
    }

    @Test
    @Transactional
    void shouldEnforceUniqueEmailConstraintOnUsers() {
        String suffix = UUID.randomUUID().toString().substring(0, 8);
        String email = "dup-check-" + suffix + "@invalid.local";
        String placeholderHash = "$2a$10$placeholderhashnotusedforrealauthentication000000000000000";

        jdbcTemplate.update(
                "INSERT INTO users (username, email, password_hash, full_name, is_active) VALUES (?, ?, ?, ?, ?)",
                "u1_" + suffix, email, placeholderHash, "Check User One", true
        );

        assertThatThrownBy(() -> jdbcTemplate.update(
                "INSERT INTO users (username, email, password_hash, full_name, is_active) VALUES (?, ?, ?, ?, ?)",
                "u2_" + suffix, email, placeholderHash, "Check User Two", true
        )).isInstanceOf(DataIntegrityViolationException.class);
    }

    @Test
    @Transactional
    void shouldEnforceForeignKeyConstraintOnProjectImages() {
        assertThatThrownBy(() -> jdbcTemplate.update(
                "INSERT INTO project_images (project_id, image_url, alt_text, is_primary, display_order) "
                        + "VALUES (?, ?, ?, ?, ?)",
                999999999L, "/invalid.png", "Invalid FK check", false, 0
        )).isInstanceOf(DataIntegrityViolationException.class);
    }
}
