import sqlite3
import sys

database_name = "netsentry.db"
connection = None

def initialize_database(db_path):
    connection = sqlite3.connect(db_path)
    
    try:
        connection.executescript("""
            CREATE TABLE IF NOT EXISTS scan_runs(
                id INTEGER PRIMARY KEY,
                started_at TEXT NOT NULL,
                finished_at TEXT,
                subnet TEXT  NOT NULL
            )
            
            CREATE TABLE IF NOT EXISTS hosts (
                id INTEGER PRIMARY KEY,
                scan_run_id INTEGER NOT NULL REFERENCES scan_runs(id),
                ip_address TEXT NOT NULL,
                hostname TEXT,
                UNIQUE (scan_run_id, ip_address)
            );                                  
                                 
                                 
                                 """)