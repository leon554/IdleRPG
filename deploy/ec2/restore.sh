#!/usr/bin/env bash
set -euo pipefail

source_uri="${1:?usage: restore.sh s3://<bucket>/<folder>/<file>.dump}"

cd "$(dirname "$0")"
set -a
source .env
set +a

dump="$(mktemp /var/tmp/idlesmith-dump.XXXXXX)"
trap 'rm -f "$dump"' EXIT

aws s3 cp --only-show-errors "$source_uri" "$dump"
docker exec -i idlesmith-db pg_restore --list <"$dump" >/dev/null

if [[ "${2:-}" != "--yes" ]]; then
    echo "This replaces everything in the database with $source_uri."
    echo "Anything players did after that backup is lost. A backup of the current data is taken first."
    read -r -p "Type restore to continue: " answer
    if [[ "$answer" != "restore" ]]; then
        echo "cancelled"
        exit 1
    fi
fi

./backup.sh pre-restore

docker compose stop api
docker exec idlesmith-db dropdb --username idlesmith --maintenance-db postgres --force idlesmith
docker exec idlesmith-db createdb --username idlesmith idlesmith
docker exec -i idlesmith-db pg_restore --username idlesmith --dbname idlesmith --no-owner --single-transaction --exit-on-error <"$dump"

docker compose up --detach --wait --wait-timeout 180 api
echo "restored $source_uri"
