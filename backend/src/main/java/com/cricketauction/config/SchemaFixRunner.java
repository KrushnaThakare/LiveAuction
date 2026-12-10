package com.cricketauction.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.*;

/**
 * Drops the UNIQUE constraint on auction_sessions.current_player_id
 * that was created when the column was mapped as @OneToOne.
 *
 * We know the exact constraint name from the error:
 *   UK_8avdtq2llamsjpyka1g2c9htj
 *
 * Strategy: try multiple approaches in order until one succeeds.
 * Uses autoCommit=true so no transaction wraps the DDL.
 */
@Component
@Order(1)   // run before anything else
public class SchemaFixRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(SchemaFixRunner.class);

    // The exact constraint name that appears in the error message
    private static final String KNOWN_CONSTRAINT = "UK_8avdtq2llamsjpyka1g2c9htj";

    private final DataSource dataSource;

    public SchemaFixRunner(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @Override
    public void run(ApplicationArguments args) {
        try (Connection conn = dataSource.getConnection()) {
            String product = conn.getMetaData().getDatabaseProductName().toLowerCase();
            if (!product.contains("mysql") && !product.contains("mariadb")) {
                return; // H2 (tests) / other — skip entirely
            }

            // Ensure Hibernate has created the table before we touch it
            boolean tableExists;
            try (ResultSet rs = conn.getMetaData().getTables(null, null, "auction_sessions", null)) {
                tableExists = rs.next();
            }
            if (!tableExists) {
                log.debug("SchemaFixRunner: auction_sessions not created yet — skipping");
                return;
            }

            // Step 0: add undo columns if they don't exist yet
            // (Hibernate ddl-auto=update only runs on application startup;
            //  this ensures columns exist even before Hibernate processes the schema)
            addUndoColumnsIfMissing(conn);
            addTournamentConfigColumnsIfMissing(conn);
            widenPlayerRoleColumn(conn);
            addPerformanceIndexes(conn);

            // Step 1: null out FK values on closed sessions first
            // (needed even if the index is already gone, prevents future constraint hits)
            nullifyClosedSessions(conn);

            // Step 2: drop the unique constraint — try by known name first
            boolean dropped = tryDropIndexByName(conn, KNOWN_CONSTRAINT);

            // Step 3: if that didn't work (e.g. name differs), scan SHOW INDEX
            if (!dropped) {
                dropped = dropAllUniqueIndexesOnColumn(conn, "current_player_id");
            }

            if (dropped) {
                log.info("SchemaFixRunner: unique constraint removed — re-auction is now possible");
            } else {
                log.info("SchemaFixRunner: no unique constraint found on current_player_id (already clean)");
            }

        } catch (Exception e) {
            log.warn("SchemaFixRunner: {}", e.getMessage());
        }
    }

    /** Add the undo metadata columns to auction_sessions if they are missing */
    private void addUndoColumnsIfMissing(Connection conn) {
        String[] columns = {
            "undo_player_id             BIGINT",
            "undo_team_id               BIGINT",
            "undo_amount                DOUBLE",
            "undo_previous_player_status VARCHAR(30)"
        };

        // Also add branding columns to app_users if missing
        addColumnsToTable(conn, "app_users", new String[]{
            "app_name     VARCHAR(100)",
            "app_logo_url VARCHAR(500)",
            "allowed_tournament_ids TEXT"
        });
        // Also ensure the status ENUM includes UNDONE
        try {
            boolean wasAuto = conn.getAutoCommit();
            conn.setAutoCommit(true);
            try (Statement st = conn.createStatement()) {
                st.execute("ALTER TABLE auction_sessions MODIFY COLUMN status " +
                        "ENUM('IDLE','ACTIVE','SOLD','UNSOLD','UNDONE') NOT NULL");
                log.debug("SchemaFixRunner: status enum updated to include UNDONE");
            } catch (SQLException e) {
                log.debug("SchemaFixRunner status enum: {}", e.getMessage());
            } finally {
                conn.setAutoCommit(wasAuto);
            }
        } catch (SQLException ignored) {}

        addColumnsToTable(conn, "auction_sessions", columns);
    }

    private void addColumnsToTable(Connection conn, String tableName, String[] columns) {
        for (String colDef : columns) {
            String colName = colDef.trim().split("\\s+")[0];
            try {
                boolean exists;
                try (ResultSet rs = conn.getMetaData().getColumns(null, null, tableName, colName)) {
                    exists = rs.next();
                }
                if (!exists) {
                    boolean wasAuto = conn.getAutoCommit();
                    conn.setAutoCommit(true);
                    try (Statement st = conn.createStatement()) {
                        st.execute("ALTER TABLE " + tableName + " ADD COLUMN " + colDef);
                        log.info("SchemaFixRunner: added column {}.{}", tableName, colName);
                    } finally {
                        conn.setAutoCommit(wasAuto);
                    }
                }
            } catch (SQLException e) {
                log.debug("SchemaFixRunner addColumn {}.{}: {}", tableName, colName, e.getMessage());
            }
        }
    }

    private void addTournamentConfigColumnsIfMissing(Connection conn) {
        addColumnsToTable(conn, "tournaments", new String[]{
            "auction_display_name VARCHAR(120)",
            "sport VARCHAR(50) DEFAULT 'CRICKET'",
            "player_roles_config TEXT",
            "overlay_show_player_stats_intro BOOLEAN DEFAULT TRUE",
            "overlay_player_stats_intro_ms INT DEFAULT 5500",
            "overlay_show_main_player_intro BOOLEAN DEFAULT TRUE",
            "overlay_main_player_intro_ms INT DEFAULT 4500",
            "overlay_main_intro_config TEXT",
            "public_view_show_teams BOOLEAN DEFAULT TRUE",
            "public_view_show_sold BOOLEAN DEFAULT TRUE",
            "public_view_show_unsold BOOLEAN DEFAULT TRUE",
            "overlay_audience_detail_fields TEXT",
            "overlay_main_detail_fields TEXT",
            "highest_sold_bid DOUBLE DEFAULT 0",
            "overlay_show_record_break BOOLEAN DEFAULT TRUE",
            "overlay_countdown_seconds INT DEFAULT 5",
            "overlay_main_verdict_stamp_ms INT DEFAULT 5000",
            "overlay_main_ribbon_sold_pulse BOOLEAN DEFAULT TRUE",
            "overlay_main_ribbon_sold_label BOOLEAN DEFAULT TRUE",
            "overlay_show_idle_main_logo BOOLEAN DEFAULT TRUE",
            "overlay_audience_text_color VARCHAR(32)",
            "overlay_audience_accent_color VARCHAR(32)",
            "overlay_audience_bid_color VARCHAR(32)",
            "overlay_audience_muted_color VARCHAR(48)",
            "overlay_audience_name_block_bg VARCHAR(48)",
            "overlay_audience_name_block_accent VARCHAR(32)",
            "overlay_audience_font_zones TEXT",
            "overlay_main_font_zones TEXT",
            "overlay_audience_layout VARCHAR(48) DEFAULT 'classic'",
            "overlay_audience_sponsor_image_url VARCHAR(500)",
            "overlay_audience_sponsor_name VARCHAR(160)",
            "overlay_show_audience_gavel BOOLEAN DEFAULT TRUE"
        });
    }

    private void addPerformanceIndexes(Connection conn) {
        addIndexIfMissing(conn, "players", "idx_players_tournament_status", "tournament_id", "status");
        addIndexIfMissing(conn, "players", "idx_players_tournament_team", "tournament_id", "team_id");
        addIndexIfMissing(conn, "teams", "idx_teams_tournament", "tournament_id");
        addIndexIfMissing(conn, "auction_sessions", "idx_auction_sessions_tournament_status", "tournament_id", "status");
        addIndexIfMissing(conn, "auction_sessions", "idx_auction_sessions_tournament_id", "tournament_id", "id");
    }

    private void addIndexIfMissing(Connection conn, String tableName, String indexName, String... columns) {
        try {
            boolean exists = false;
            try (ResultSet rs = conn.getMetaData().getIndexInfo(null, null, tableName, false, false)) {
                while (rs.next()) {
                    if (indexName.equalsIgnoreCase(rs.getString("INDEX_NAME"))) {
                        exists = true;
                        break;
                    }
                }
            }
            if (!exists) {
                boolean wasAuto = conn.getAutoCommit();
                conn.setAutoCommit(true);
                try (Statement st = conn.createStatement()) {
                    st.execute("CREATE INDEX " + indexName + " ON " + tableName + " (" + String.join(",", columns) + ")");
                    log.info("SchemaFixRunner: added index {} on {}", indexName, tableName);
                } finally {
                    conn.setAutoCommit(wasAuto);
                }
            }
        } catch (SQLException e) {
            log.debug("SchemaFixRunner addIndex {}.{}: {}", tableName, indexName, e.getMessage());
        }
    }

    private void widenPlayerRoleColumn(Connection conn) {
        try {
            boolean wasAuto = conn.getAutoCommit();
            conn.setAutoCommit(true);
            try (Statement st = conn.createStatement()) {
                st.execute("ALTER TABLE players MODIFY COLUMN role VARCHAR(50) NOT NULL");
                log.debug("SchemaFixRunner: player role column is VARCHAR(50)");
            } finally {
                conn.setAutoCommit(wasAuto);
            }
        } catch (SQLException e) {
            log.debug("SchemaFixRunner role column: {}", e.getMessage());
        }
    }

    /** Null out FK columns on closed sessions so existing data never triggers the constraint */
    private void nullifyClosedSessions(Connection conn) {
        try {
            boolean wasAuto = conn.getAutoCommit();
            conn.setAutoCommit(true);
            try (Statement st = conn.createStatement()) {
                int n = st.executeUpdate(
                    "UPDATE auction_sessions " +
                    "SET current_player_id = NULL, highest_bidder_team_id = NULL " +
                    "WHERE status IN ('SOLD','UNSOLD') " +
                    "  AND (current_player_id IS NOT NULL OR highest_bidder_team_id IS NOT NULL)"
                );
                if (n > 0) log.info("SchemaFixRunner: nulled FK columns on {} closed sessions", n);
            } finally {
                conn.setAutoCommit(wasAuto);
            }
        } catch (SQLException e) {
            log.debug("SchemaFixRunner nullify: {} (table may not exist yet)", e.getMessage());
        }
    }

    /** Try to drop a specific index by its exact name */
    private boolean tryDropIndexByName(Connection conn, String indexName) {
        try {
            boolean wasAuto = conn.getAutoCommit();
            conn.setAutoCommit(true);   // DDL must run outside a transaction in MySQL
            try (Statement st = conn.createStatement()) {
                st.execute("ALTER TABLE auction_sessions DROP INDEX `" + indexName + "`");
                log.info("SchemaFixRunner: dropped index '{}' by name", indexName);
                return true;
            } finally {
                conn.setAutoCommit(wasAuto);
            }
        } catch (SQLException e) {
            // 1091 = Can't DROP INDEX, check that index exists  → already gone, that's fine
            if (e.getErrorCode() == 1091) {
                log.debug("SchemaFixRunner: index '{}' already gone (1091)", indexName);
            } else {
                log.warn("SchemaFixRunner: DROP INDEX '{}' failed ({}): {}", indexName, e.getErrorCode(), e.getMessage());
            }
            return false;
        }
    }

    /** Scan SHOW INDEX and drop every unique index on the given column */
    private boolean dropAllUniqueIndexesOnColumn(Connection conn, String columnName) {
        boolean anyDropped = false;
        try (Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery("SHOW INDEX FROM auction_sessions")) {
            while (rs.next()) {
                String col     = rs.getString("Column_name");
                int    nonUniq = rs.getInt("Non_unique");
                String key     = rs.getString("Key_name");
                if (columnName.equals(col) && nonUniq == 0 && !"PRIMARY".equals(key)) {
                    if (tryDropIndexByName(conn, key)) anyDropped = true;
                }
            }
        } catch (SQLException e) {
            log.debug("SchemaFixRunner SHOW INDEX: {}", e.getMessage());
        }
        return anyDropped;
    }
}
