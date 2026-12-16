import csv
import sqlite3

conn = sqlite3.connect("banco.db")

rotas_criadas = {}

with open("precos-ficticios.csv", encoding="utf-8") as arquivo:
    for linha in csv.DictReader(arquivo):
        rota = (linha["origem"], linha["destino"])

        # rotas
        if rota not in rotas_criadas:
            cursor = conn.execute(
                "INSERT INTO rotas (origem, destino) VALUES (?, ?)", rota
            )
            rotas_criadas[rota] = cursor.lastrowid
        id_rota = rotas_criadas[rota]

        # voos
        cursor = conn.execute(
            "INSERT INTO voos (id_rota, companhia, numero_voo, data_voo) "
            "VALUES (?, ?, ?, ?)",
            (id_rota, linha["companhia"], linha["numero_voo"], linha["data"]),
        )
        id_voo = cursor.lastrowid

        # preços
        conn.execute(
            "INSERT INTO precos (id_voo, valor) VALUES (?, ?)",
            (id_voo, float(linha["preco"])),
        )

conn.commit()

# teste
# for tabela in ["rotas", "voos", "precos"]:
#     print(f"\n--- {tabela} ---")
#     for registro in conn.execute(f"SELECT * FROM {tabela} LIMIT 5"):
#         print(registro)
#
# conn.close()
