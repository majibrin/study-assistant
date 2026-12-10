#!/usr/bin/env bash

set -euo pipefail

cd "$(dirname "$0")"

# Install dependencies
python -m pip install -r requirements.txt

# Collect static files
python manage.py collectstatic --no-input

# Apply database migrations
python manage.py migrate --no-input
