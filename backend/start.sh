#!/bin/sh

set -eu

: "${DATABASE_URL:?DATABASE_URL must be configured}"
: "${SECRET_KEY:?SECRET_KEY must be configured}"

python manage.py collectstatic --no-input
python manage.py migrate --no-input

exec gunicorn core.wsgi:application \
    --bind "0.0.0.0:${PORT:-10000}" \
    --workers 1 \
    --timeout 150 \
    --access-logfile - \
    --error-logfile -
