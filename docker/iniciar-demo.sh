#!/bin/sh
# Arranque del contenedor: MariaDB en segundo plano y Next.js en el puerto que asigne Render ($PORT).
set -e
cd /app
PORT="${PORT:-10000}"

# Clave para firmar los tokens de sesión: nueva en cada arranque (nunca en el repositorio)
if [ -z "$SECRET_KEY" ]; then
  SECRET_KEY="$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')"
fi
export SECRET_KEY JWT_SECRET="$SECRET_KEY"

mkdir -p /run/mysqld && chown mysql:mysql /run/mysqld
mysqld_safe --user=mysql >/dev/null 2>&1 &
for i in $(seq 1 60); do mysqladmin ping --silent && break; sleep 1; done

exec node node_modules/next/dist/bin/next start -H 0.0.0.0 -p "$PORT"
