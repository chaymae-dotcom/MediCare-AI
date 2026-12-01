from datetime import datetime, timezone
from pathlib import Path
import sqlite3
import threading

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "medical_chatbot.db"

# Nombre maximal d'échanges conservés dans la fenêtre glissante
MAX_HISTORY_ROWS = 20

conn = sqlite3.connect(DB_PATH, check_same_thread=False)
cursor = conn.cursor()
db_lock = threading.Lock()


def init_db() -> None:
    """Crée la table des conversations si elle n'existe pas encore."""
    with db_lock:
        cursor.execute(
            """
            CREATE TABLE IF NOT EXISTS chats (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                question TEXT NOT NULL,
                answer TEXT NOT NULL,
                language TEXT DEFAULT 'fr',
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


def _prune_sliding_window(max_rows: int = MAX_HISTORY_ROWS) -> None:
    """Garde uniquement les `max_rows` échanges les plus récents (fenêtre glissante)."""
    cursor.execute(
        """
        DELETE FROM chats
        WHERE id NOT IN (
            SELECT id FROM chats
            ORDER BY id DESC
            LIMIT ?
        )
        """,
        (max_rows,),
    )


def save_chat(
    question: str,
    answer: str,
    language: str = "fr",
    max_rows: int = MAX_HISTORY_ROWS,
) -> None:
    """Enregistre un échange et fait glisser la fenêtre pour ne garder que les plus récents."""
    with db_lock:
        cursor.execute(
            """
            INSERT INTO chats (question, answer, language, created_at)
            VALUES (?, ?, ?, ?)
            """,
            (question, answer, language, datetime.now(timezone.utc).isoformat()),
        )
        _prune_sliding_window(max_rows=max_rows)
        conn.commit()


def get_recent_chats(limit: int = MAX_HISTORY_ROWS) -> list[tuple]:
    """Récupère les derniers échanges dans l'ordre chronologique."""
    with db_lock:
        cursor.execute(
            """
            SELECT id, question, answer, language, created_at
            FROM chats
            ORDER BY id DESC
            LIMIT ?
            """,
            (limit,),
        )
        rows = cursor.fetchall()
    return list(reversed(rows))


init_db()