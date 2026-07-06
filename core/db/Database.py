import psycopg

def dbConnect():
    conn = psycopg.connect(
        host="localhost",
        dbname="hopital_sig",
        user="postgres",
        password="postgres"
    )
    return conn