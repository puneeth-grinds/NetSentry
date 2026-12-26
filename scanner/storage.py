import sqlite3

def initialize_database(db_name):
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

db_name = "netsentry.db"
initialize_database(db_name)
    