import sqlite3
import sys

database_name = "netsentry.db"
connection = None

try:
    connection = sqlite3.connect(database_name)
    print("Database created and opened successfully")
except sqlite3.Error as error:
    print("Database Error:", error)
    sys.exit(1)


cursor = connection.cursor()

cursor.execute("""
    CREATE TABLE IF NOT EXISTS scan_runs (
        id INTEGER PRIMARY KEY,
        started_at TEXT NOT NULL,
        finished_at TEXT,
        subnet TEXT NOT NULL
    )
""")
connection.commit()