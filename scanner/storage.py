import sqlite3
from datetime import datetime, timezone


def utc_now():
    """UTC timestamp in ISO 8601, e.g. 2026-12-27T08:26:43Z (sorts correctly)."""
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def connect(db_path):
    """Open a connection with foreign keys enforced."""
    connection = sqlite3.connect(db_path)
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def create_scan_run(connection, subnet):
    """Insert a new run (finished_at stays NULL) and return its id."""
    cursor = connection.execute(
        "INSERT INTO scan_runs (started_at, subnet) VALUES (?, ?)",
        (utc_now(), subnet),
    )
    connection.commit()
    return cursor.lastrowid


def finish_scan_run(connection, run_id):
    """Set finished_at on a run."""
    connection.execute(
        "UPDATE scan_runs SET finished_at = ? WHERE id = ?",
        (utc_now(), run_id),
    )
    connection.commit()


def save_host(connection, run_id, device):
    """Insert one live host found in a run and return its id. device = {'ip', 'mac', 'hostname'}."""
    cursor = connection.execute(
        "INSERT INTO hosts (scan_run_id, ip, mac, hostname, status) VALUES (?, ?, ?, ?, ?)",
        (run_id, device["ip"], device.get("mac"), device.get("hostname"), "up"),
    )
    return cursor.lastrowid


def save_port(connection, host_id, port, service, banner, risk_level, risk_reason):
    """Insert one open TCP port for a host. Caller commits."""
    connection.execute(
        "INSERT INTO ports (host_id, port, protocol, state, service, banner, risk_level, risk_reason ) VALUES (?, ?, 'tcp', 'open',?, ?, ?, ?)",
        (host_id, port, service, banner, risk_level, risk_reason),
    )


def get_previous_run_id(connection, run_id, subnet):
    """Return the id of the latest finished run before run_id on the same subnet, or None."""
    row = connection.execute(
        """
        SELECT id
        FROM scan_runs
        WHERE finished_at IS NOT NULL
            AND id < ?
            AND subnet = ?
        ORDER BY id DESC
        LIMIT 1
        """,
        (run_id, subnet),
    ).fetchone()

    return row[0] if row else None


def get_host_ips(connection, run_id):
    """Return the set of host IPs found in a run."""
    rows = connection.execute(
        "SELECT ip FROM hosts WHERE scan_run_id = ?",
        (run_id,),
    ).fetchall()

    return {ip for (ip,) in rows}


def get_open_ports(connection, run_id):
    """Return the set of (ip, port) pairs that were open in a run."""
    rows = connection.execute(
        """
        SELECT hosts.ip, ports.port
        FROM ports
        JOIN hosts ON hosts.id = ports.host_id
        WHERE hosts.scan_run_id = ?
          AND ports.state = 'open'
        """,
        (run_id,),
    ).fetchall()

    return {(ip, port) for ip, port in rows}


def save_changes(connection, run_id, change_type, details):
    """Insert one change (e.g. new_host, port_opened) for a run. Caller commits."""
    connection.execute(
        """
        INSERT INTO changes (scan_run_id, change_type, details)
        VALUES (?, ?, ?)
        """,
        (run_id, change_type, details),
    )


def initialize_database(db_name):
    """Create the four tables if they don't exist yet (safe to call on every start)."""
    connection = sqlite3.connect(db_name)

    try:
        connection.executescript("""
            CREATE TABLE IF NOT EXISTS scan_runs(
                id INTEGER PRIMARY KEY,
                started_at TEXT NOT NULL,
                finished_at TEXT,
                subnet TEXT  NOT NULL
            );

            CREATE TABLE IF NOT EXISTS hosts (
                id INTEGER PRIMARY KEY,
                scan_run_id INTEGER NOT NULL REFERENCES scan_runs(id),
                ip TEXT NOT NULL,
                mac TEXT,
                hostname TEXT,
                status TEXT,
                UNIQUE (scan_run_id, ip)
            );

            CREATE TABLE IF NOT EXISTS ports (
                id INTEGER PRIMARY KEY,
                host_id INTEGER NOT NULL REFERENCES hosts(id),
                port INTEGER NOT NULL,
                protocol TEXT NOT NULL DEFAULT 'tcp',
                state TEXT NOT NULL,
                service TEXT,
                banner TEXT,
                risk_level TEXT,
                risk_reason TEXT,
                UNIQUE (host_id, port, protocol)
            );

            CREATE TABLE IF NOT EXISTS changes (
                id INTEGER PRIMARY KEY,
                scan_run_id INTEGER NOT NULL REFERENCES scan_runs(id),
                change_type TEXT NOT NULL,
                details TEXT
            );
        """)
        connection.commit()
        print("Database and tables created successfully")
    finally:
        connection.close()
