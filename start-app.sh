#!/bin/sh
set -e

echo "Waiting for MySQL..."
until mysqladmin ping -h 127.0.0.1 -u root -p"${MYSQL_ROOT_PASSWORD}" --silent 2>/dev/null; do
  sleep 2
done
echo "MySQL is ready"

if [ "$RUN_MIGRATIONS" = "true" ]; then
  echo "Running migrations..."
  node /app/node_modules/prisma/build/index.js db push --accept-data-loss --skip-generate
  echo "Migrations done"
fi

if [ "$SEED_DATABASE" = "true" ]; then
  echo "Seeding database..."
  node /app/prisma/seed.js
  echo "Seeding done"
elif [ "$SEED_DATABASE" != "false" ]; then
  # Auto-seed on first run if no cards exist
  CARD_COUNT=$(mysql -h 127.0.0.1 -u "${MYSQL_USER}" -p"${MYSQL_PASSWORD}" "${MYSQL_DATABASE}" -sNe "SELECT COUNT(*) FROM Weapon;" 2>/dev/null || echo "0")
  if [ "$CARD_COUNT" = "0" ]; then
    echo "No cards found — seeding database..."
    node /app/prisma/seed.js
    echo "Seeding done"
  fi
fi

node /app/prisma/seed-admin.js
node /app/prisma/seed-precons.js

if [ -n "$LICENSE_KEY" ] && [ -n "$LICENSE_SERVER_URL" ]; then
  echo "Checking license..."
  node /app/scripts/check-license.js || {
    echo "License validation failed — cannot start"
    exit 1
  }
fi

echo "Starting app..."
exec node /app/server.js
