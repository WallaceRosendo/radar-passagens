import sqlite3

conn = sqlite3.connect("banco.db")
conn.executescript(open("schema.sql", encoding="utf-8").read())
conn.commit()

# teste
# tabelas = conn.execute(
#     "SELECT name FROM sqlite_master WHERE type = 'table'"
# ).fetchall()
# print("Tabelas criadas:", [t[0] for t in tabelas])
# conn.close()