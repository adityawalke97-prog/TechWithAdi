package com.techwithadu.config;

import com.zaxxer.hikari.HikariDataSource;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import javax.sql.DataSource;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/**
 * Verifies live TiDB Cloud connectivity and logs safe, non-sensitive metadata on startup.
 * Never logs credentials, tokens, or connection passwords.
 */
@Component
public class DatabaseConnectionLogger implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DatabaseConnectionLogger.class);

    private final DataSource dataSource;

    public DatabaseConnectionLogger(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @Override
    public void run(ApplicationArguments args) {
        try (Connection connection = dataSource.getConnection()) {
            DatabaseMetaData metaData = connection.getMetaData();
            String sslCipher = readSslCipher(connection);
            String poolName = (dataSource instanceof HikariDataSource hikari)
                    ? hikari.getPoolName()
                    : dataSource.getClass().getSimpleName();

            log.info(
                    "Database connection verified | product={} | version={} | catalog={} | pool={} | tlsCipher={}",
                    metaData.getDatabaseProductName(),
                    metaData.getDatabaseProductVersion(),
                    connection.getCatalog(),
                    poolName,
                    sslCipher
            );
        } catch (SQLException ex) {
            log.error("Failed to verify database connection on startup: SQLState={}, errorCode={}",
                    ex.getSQLState(), ex.getErrorCode());
            throw new IllegalStateException("TiDB Cloud database connectivity check failed on startup", ex);
        }
    }

    private String readSslCipher(Connection connection) {
        try (PreparedStatement stmt = connection.prepareStatement("SHOW STATUS LIKE 'Ssl_cipher'");
             ResultSet rs = stmt.executeQuery()) {
            if (rs.next()) {
                String cipher = rs.getString(2);
                return (cipher == null || cipher.isBlank()) ? "NONE" : cipher;
            }
        } catch (SQLException ex) {
            log.debug("Could not query Ssl_cipher status: {}", ex.getSQLState());
        }
        return "UNKNOWN";
    }
}
