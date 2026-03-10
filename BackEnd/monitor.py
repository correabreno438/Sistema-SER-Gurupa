import sqlite3
import os
from datetime import datetime
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / 'db.sqlite3'
LOG_FILE = BASE_DIR / 'monitor.log'

def monitor():
    if not DB_PATH.exists():
        print("❌ Banco de dados não encontrado.")
        return
    tamanho = os.path.getsize(DB_PATH) / (1024 * 1024)
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM pacientes_paciente")
    total = cursor.fetchone()[0]
    conn.close()
    with open(LOG_FILE, 'a') as f:
        data = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        f.write(f"{data} - Pacientes: {total} - Tamanho: {tamanho:.2f}MB\n")
    print(f"📊 Monitor: {total} pacientes | {tamanho:.2f}MB")

if __name__ == "__main__":
    monitor()