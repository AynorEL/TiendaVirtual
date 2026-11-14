#!/bin/sh
# Se ejecuta al construir la imagen: crea la base de datos con el esquema y los datos de demostración.
set -e
cd /app

mkdir -p /run/mysqld && chown mysql:mysql /run/mysqld
mysqld_safe --user=mysql >/dev/null 2>&1 &
for i in $(seq 1 60); do mysqladmin ping --silent && break; sleep 1; done

mysql < database/tiendavirtual.sql
mysql <<'SQL'
CREATE USER IF NOT EXISTS 'tienda'@'localhost' IDENTIFIED BY 'tienda_demo';
CREATE USER IF NOT EXISTS 'tienda'@'127.0.0.1' IDENTIFIED BY 'tienda_demo';
GRANT ALL PRIVILEGES ON `dbtiendavirtual`.* TO 'tienda'@'localhost';
GRANT ALL PRIVILEGES ON `dbtiendavirtual`.* TO 'tienda'@'127.0.0.1';
FLUSH PRIVILEGES;
SQL

mysqladmin shutdown
for i in $(seq 1 30); do [ -e /run/mysqld/mysqld.sock ] || break; sleep 1; done
echo "Base de datos de demostración lista."
