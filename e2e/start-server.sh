#!/bin/sh
# e2e API on :3001 and app on :4201, so a dev stack on :3000/:4200 can keep running.
# Usage (from e2e/): ./start-server.sh [dev]   (dev = unminified build)
set -e

API_PORT=3001
APP_PORT=4201

if ! mjml --version 2>/dev/null | grep -qE 'mjml-(cli|core): 4\.'; then
  echo 'Installing mjml@4...'
  npm install -g mjml@4
fi

echo 'Starting API...'

cd ../../otp-api
# fti_e2e lives in the dev Postgres container; no-op if the dev stack already runs it.
docker compose up -d db
export RAILS_ENV=e2e APP_URL="http://localhost:$API_PORT" OBSERVATIONS_TOOL_URL="http://localhost:$APP_PORT"
bundle exec rails e2e:setup
# Own pid file: the dev server holds tmp/pids/server.pid.
bundle exec rails s -b localhost -p "$API_PORT" -P tmp/pids/e2e-server.pid &
API_PID=$!
trap 'kill $API_PID 2>/dev/null' EXIT INT TERM

echo 'Starting Observations Tool...'
cd ../otp-observations-tool/
fnm use

if [ "${1:-}" = "dev" ]; then
  echo 'Starting unminified e2e server...'
  yarn start:e2e-coverage
else
  echo 'Starting prod e2e server...'
  yarn start:e2e
fi
