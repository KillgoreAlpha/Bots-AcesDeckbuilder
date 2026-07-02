#!/bin/sh
set -e

echo "Starting Bots and Aces Deckbuilder..."

# ─── Secret management ───────────────────────────────────────────────────────
# If SECRETS_FILE exists (mounted volume or prior run), load it and skip
# generation entirely. Otherwise generate fresh secrets and write the file.
# Mount: -v /host/path/secrets.env:/app/secrets.env

SECRETS_FILE="${SECRETS_FILE:-/app/secrets.env}"

gen_secret() {
  openssl rand -base64 32
}

if [ -f "$SECRETS_FILE" ]; then
  # Load existing secrets; env vars already set by docker run -e take priority
  while IFS= read -r line; do
    case "$line" in
      '#'*|''|' '*) continue ;;
    esac
    key="${line%%=*}"
    val="${line#*=}"
    eval "current=\$$key"
    if [ -z "$current" ]; then
      export "$key=$val"
    fi
  done < "$SECRETS_FILE"
  echo "Loaded secrets from ${SECRETS_FILE}"
else
  # No secrets file — use values already set via -e flags, generate any missing
  echo "No secrets file found, writing secrets..."
  for var in NEXTAUTH_SECRET MYSQL_ROOT_PASSWORD MYSQL_PASSWORD CRON_SECRET ADMIN_SECRET; do
    eval "val=\$$var"
    if [ -z "$val" ]; then
      val="$(gen_secret)"
      eval "export ${var}='${val}'"
    fi
  done

  tmpfile="${SECRETS_FILE}.tmp"
  : > "$tmpfile"
  echo "# Auto-generated secrets — keep this file safe and out of version control" >> "$tmpfile"
  echo "# Generated: $(date -u '+%Y-%m-%dT%H:%M:%SZ')" >> "$tmpfile"
  echo "" >> "$tmpfile"
  for var in NEXTAUTH_SECRET MYSQL_ROOT_PASSWORD MYSQL_PASSWORD CRON_SECRET ADMIN_SECRET; do
    eval "val=\$$var"
    echo "${var}=${val}" >> "$tmpfile"
  done
  cp "$tmpfile" "$SECRETS_FILE" && rm -f "$tmpfile"
  echo "Secrets written to ${SECRETS_FILE}"
fi

# ─── URL-encode helper ───────────────────────────────────────────────────────
url_encode() {
  printf '%s' "$1" | sed \
    -e 's/%/%25/g' \
    -e 's/+/%2B/g' \
    -e 's/ /%20/g' \
    -e 's/!/%21/g' \
    -e 's/#/%23/g' \
    -e 's/\$/%24/g' \
    -e 's/&/%26/g' \
    -e 's/'\''/%27/g' \
    -e 's/(/%28/g' \
    -e 's/)/%29/g' \
    -e 's/\*/%2A/g' \
    -e 's/,/%2C/g' \
    -e 's|/|%2F|g' \
    -e 's/:/%3A/g' \
    -e 's/;/%3B/g' \
    -e 's/=/%3D/g' \
    -e 's/?/%3F/g' \
    -e 's/@/%40/g' \
    -e 's/\[/%5B/g' \
    -e 's/\]/%5D/g'
}

ENCODED_PASSWORD="$(url_encode "${MYSQL_PASSWORD}")"
DATABASE_URL="mysql://${MYSQL_USER}:${ENCODED_PASSWORD}@127.0.0.1:3306/${MYSQL_DATABASE}"
export DATABASE_URL

# ─── Write /app/.env for Prisma CLI ─────────────────────────────────────────
write_env_file() {
  ENV_FILE="/app/.env"
  : > "$ENV_FILE"
  for var in \
    DATABASE_URL \
    NEXTAUTH_SECRET \
    NEXTAUTH_URL \
    CRON_SECRET \
    ADMIN_SECRET \
    NODE_ENV \
    RUN_MIGRATIONS \
    SEED_DATABASE \
    GENERATE_PRISMA \
    SKIP_DB_WAIT \
    MYSQL_USER \
    MYSQL_PASSWORD \
    MYSQL_DATABASE \
    MYSQL_ROOT_PASSWORD \
    RESEND_API_KEY; do
    eval "val=\$$var"
    if [ -n "$val" ]; then
      echo "${var}=${val}" >> "$ENV_FILE"
    fi
  done
  echo ".env written"
}

# ─── MariaDB init ────────────────────────────────────────────────────────────
init_mysql() {
  if [ ! -d "/var/lib/mysql/mysql" ]; then
    echo "Initializing database..."
    mysql_install_db --user=mysql --datadir=/var/lib/mysql --skip-test-db

    mysqld --user=mysql --socket=/var/run/mysqld/mysqld.sock --skip-networking &
    MYSQL_TMP_PID=$!

    until mysqladmin ping --socket=/var/run/mysqld/mysqld.sock --silent 2>/dev/null; do
      sleep 1
    done

    mysql --socket=/var/run/mysqld/mysqld.sock -u root << SQL
SET PASSWORD FOR 'root'@'localhost' = PASSWORD('${MYSQL_ROOT_PASSWORD}');
CREATE DATABASE IF NOT EXISTS \`${MYSQL_DATABASE}\`;
CREATE USER IF NOT EXISTS '${MYSQL_USER}'@'%' IDENTIFIED BY '${MYSQL_PASSWORD}';
GRANT ALL PRIVILEGES ON \`${MYSQL_DATABASE}\`.* TO '${MYSQL_USER}'@'%';
FLUSH PRIVILEGES;
SQL

    kill $MYSQL_TMP_PID
    wait $MYSQL_TMP_PID 2>/dev/null || true
    echo "Database initialized"
  else
    echo "Database already initialized"
  fi
}

write_env_file
init_mysql

chown -R mysql:mysql /var/lib/mysql

# Remove stale lock/pid/socket files left on EFS by a previous container.
# Without this, MariaDB fails to acquire aria_log_control on restart.
rm -f /var/lib/mysql/aria_log_control
rm -f /var/run/mysqld/mysqld.pid
rm -f /var/run/mysqld/mysqld.sock

echo "Starting services via supervisord..."
exec supervisord -c /etc/supervisor/conf.d/supervisord.conf
