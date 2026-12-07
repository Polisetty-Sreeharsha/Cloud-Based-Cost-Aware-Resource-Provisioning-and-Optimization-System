
import sqlite3
from pathlib import Path

DATABASE_PATH = Path(__file__).parent / "cloudopt.db"


def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    connection = get_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS metrics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            cpu_usage REAL NOT NULL,
            memory_usage REAL NOT NULL,
            network_in REAL NOT NULL,
            network_out REAL NOT NULL
        )
    """)

    connection.commit()
    connection.close()


def save_metrics(cpu, memory, network_in, network_out):
    connection = get_connection()

    connection.execute("""
        INSERT INTO metrics (
            cpu_usage,
            memory_usage,
            network_in,
            network_out
        )
        VALUES (?, ?, ?, ?)
    """, (cpu, memory, network_in, network_out))

    connection.commit()
    connection.close()


def get_historical_metrics(limit=100):
    connection = get_connection()

    rows = connection.execute("""
        SELECT *
        FROM metrics
        ORDER BY id DESC
        LIMIT ?
    """, (limit,)).fetchall()

    connection.close()

    return [dict(row) for row in reversed(rows)]
