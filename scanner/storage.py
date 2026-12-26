import sqlite3
import sys

database_name = "netsentry.db"
connection = None

def initialize_database(db_path):
    connection = sqlite3.connect(db_path)
    
        try:
        connection.execute("PRAGMA foreign_keys = ON")
        connection.executescript("""
            CREATE TABLE IF NOT EXISTS scan_runs (
                id INTEGER PRIMARY KEY,
                started_at TEXT NOT NULL,
                finished_at TEXT,
                subnet TEXT NOT NULL
            );