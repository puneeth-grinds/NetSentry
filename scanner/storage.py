import sqlite3

database_name = "netsentry.db"
connection = None

try:
    connection = sqlite3.connect(database_name)
    print("Database created and opened successfully")
except sqlite3.Error as error:
    print("Database Error:", error)
finally:
    if connection is None:
        connection.close()
        print("database connection closed")

cursor = connection.cursor()

cursor.execute("""
    CREATE TABLE IF NOT EXISTS scan_runs (
        id INTEGER PRIMARY KEY,
        started_at TEXT NOT NULL,
        finished_at TEXT NOT NULL,
        finished_at TEXT NOT NULL
    )
""")
