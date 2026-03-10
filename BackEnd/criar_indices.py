import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent / 'db.sqlite3'

def criar_indices():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_paciente_cpf ON pacientes_paciente (cpf);")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_paciente_sus ON pacientes_paciente (sus);")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_paciente_nome ON pacientes_paciente (nome);")
    conn.commit()
    conn.close()
    print("✅ Índices criados/verificados.")

if __name__ == "__main__":
    criar_indices()