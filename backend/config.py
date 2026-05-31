import pymysql

def get_db():
    return pymysql.connect(
        host="127.0.0.1",
        port=3306,
        user="root",
        password="",
        database="salade_db",
        cursorclass=pymysql.cursors.DictCursor
    )