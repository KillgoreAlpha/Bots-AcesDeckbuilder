#!/bin/sh

echo "Analytics cron waiting for app to start..."
sleep 60

echo "Analytics cron started"
while true; do
  curl -sX POST -H "Authorization: Bearer ${CRON_SECRET}" http://localhost:3000/api/analytics/update-stats
  sleep 21600
done
