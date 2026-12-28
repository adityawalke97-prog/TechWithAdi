# TechWithAdu – Java 21 Spring Boot Backend (TiDB Cloud Database Phase)

This directory contains the Java 21 LTS + Spring Boot 3.4.3 backend for **TechWithAdu**, configured for **TiDB Cloud** (MySQL-compatible) with TLS/SSL, HikariCP connection pooling, and versioned Flyway migrations.

Architecture: `Controller → Service → Repository → TiDB Cloud`

## 1. Database Architecture (`techwithadu_db`)

All 10 tables use `BIGINT AUTO_INCREMENT` primary keys (except the composite join key on `user_roles`), `DATETIME(6)` timestamps (exact match for Java `LocalDateTime`), `DECIMAL(12,2)` for optional monetary amounts, `ENGINE=InnoDB`, and `utf8mb4_unicode_ci`.

| Migration | Tables Created | Key Constraints & Relationships |
|---|---|---|
| `V1__create_users_and_roles.sql` | `roles`, `users`, `user_roles` | Unique `roles.name`, unique `users.username` & `users.email` (BCrypt hashes only in `password_hash`), composite PK + FKs on `user_roles` |
| `V2__create_projects.sql` | `projects`, `project_images` | Unique `projects.slug`, FK `projects.created_by -> users.id (SET NULL)`, FK `project_images.project_id -> projects.id (CASCADE)` |
| `V3__create_services.sql` | `services` | Unique `services.slug`, `starting_price DECIMAL(12,2)` (`CHECK >= 0`), active/order & project_type indexes |
| `V4__create_inquiries.sql` | `inquiries`, `inquiry_status_history` | Unique `reference_id`, `estimated_budget_amount DECIMAL(12,2)` (`CHECK >= 0`), status `CHECK` (`PENDING`, `CONTACTED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`), FK history -> inquiry (`CASCADE`) & user (`SET NULL`) |
| `V5__create_website_settings.sql` | `website_settings` | Unique `setting_key`, FK `updated_by -> users.id (SET NULL)` |
| `V6__create_admin_activity_logs.sql` | `admin_activity_logs` | FK `user_id -> users.id (SET NULL)`, indexes on `(user_id, created_at)`, `(entity_type, entity_id)`, `action` |

All migrations are **non-destructive** (`CREATE TABLE IF NOT EXISTS`, `clean-disabled: true`, `out-of-order: false`) and contain **zero fake records**.

## 2. Database Configuration Files
- `pom.xml` — Java 21, Spring Boot 3.4.3, Spring Data JPA, HikariCP, Flyway (`flyway-core`, `flyway-mysql`), MySQL Connector/J, Spring Security, Validation, JJWT, SpringDoc OpenAPI 3, Actuator, and Spring Boot Test (no H2 / SQLite / Firebase / Supabase).
- `src/main/resources/application.yml` — Base TiDB Cloud JDBC URL (`sslMode=VERIFY_IDENTITY&enabledTLSProtocols=TLSv1.2,TLSv1.3`), HikariCP pool (`TechWithAduHikariPool`), Flyway (`validate-on-migrate: true`, `clean-disabled: true`), Hibernate (`ddl-auto: validate`, `open-in-view: false`, `MySQLDialect`), Actuator DB health probe, and structured logging.
- `src/main/resources/application-dev.yml` — Dev profile with Swagger UI enabled and verbose Flyway/Hikari/SQL logging.
- `src/main/resources/application-prod.yml` — Production profile with strict TLS, `ddl-auto: validate`, larger pool, and Swagger disabled by default.
- `.env.example` — Template for `TIDB_HOST`, `TIDB_PORT`, `TIDB_DATABASE`, `TIDB_USERNAME`, `TIDB_PASSWORD`, TLS, HikariCP, JWT, CORS, and contact settings.
- `src/main/java/com/techwithadu/config/DatabaseConnectionLogger.java` — Startup verifier logging safe DB version, catalog, pool name, and TLS cipher (never credentials).
- `src/test/java/com/techwithadu/db/TiDbConnectionIntegrationTest.java` — Live integration test suite gated by `TIDB_HOST`, verifying connectivity, TLS cipher, Flyway V1–V6, all 10 tables, CRUD (rolled back), unique email constraint, and FK constraint.

## 3. TiDB Cloud Setup Instructions
1. Sign in to **TiDB Cloud** (https://tidbcloud.com) and create a **Serverless** (or Dedicated) cluster.
2. Open the cluster overview and click **Connect**.
   - Select **Java** / **General** as the client option.
   - Generate and copy your root/app password once (store it securely; never commit it).
3. In the TiDB Cloud SQL Editor, create the database if it does not exist:
   ```sql
   CREATE DATABASE IF NOT EXISTS techwithadu_db
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_unicode_ci;
   ```
4. Ensure foreign keys are enabled (default `ON` on TiDB Cloud Serverless):
   ```sql
   SHOW VARIABLES LIKE 'tidb_enable_foreign_key';
   ```
5. Copy `/backend/.env.example` to `/backend/.env` and fill in:
   ```bash
   export SPRING_PROFILES_ACTIVE=dev
   export TIDB_HOST="<your-cluster-host>.prod.aws.tidbcloud.com"
   export TIDB_PORT="4000"
   export TIDB_DATABASE="techwithadu_db"
   export TIDB_USERNAME="<your-tidb-username>"
   export TIDB_PASSWORD="<your-tidb-password>"
   export TIDB_SSL_MODE="VERIFY_IDENTITY"
   ```
   > **Note on CA certificate:** Modern JDK 21 installations trust ISRG Root X1 (used by TiDB Cloud) automatically. If your OS/JDK throws a PKIX error, download the TiDB Cloud CA bundle from the Connect dialog and set `TIDB_TRUST_STORE_PARAMS` using the JDBC truststore parameter or import the cert into the JDK truststore (`keytool -importcert`).

## 4. Exact Commands to Run & Verify (Requires Java 21 + Maven 3.9+)
```bash
cd backend

# Load your local environment variables (do not commit .env)
set -a && source .env && set +a

# 1. Compile cleanly
mvn clean compile

# 2. Run the live TiDB Cloud connectivity, Flyway, CRUD & constraint test suite
mvn test -Dtest=TiDbConnectionIntegrationTest

# 3. Start Spring Boot (executes Flyway V1-V6 and runs DatabaseConnectionLogger)
mvn spring-boot:run

# 4. Verify Actuator DB health endpoint (in another terminal)
curl -i http://localhost:8080/actuator/health
```
