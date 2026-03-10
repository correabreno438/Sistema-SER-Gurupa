import shutil
import os
from datetime import datetime
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / 'db.sqlite3'
BACKUP_DIR = BASE_DIR / 'backups'

def criar_backup():
    BACKUP_DIR.mkdir(exist_ok=True)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_file = BACKUP_DIR / f"backup_{timestamp}.sqlite3"
    shutil.copy2(DB_PATH, backup_file)
    print(f"✅ Backup criado: {backup_file}")

    backups = sorted(BACKUP_DIR.glob("backup_*.sqlite3"), key=os.path.getmtime)
    while len(backups) > 30:
        backups[0].unlink()
        backups.pop(0)

if __name__ == "__main__":
    criar_backup()