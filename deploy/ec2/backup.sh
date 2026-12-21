#!/usr/bin/env bash
set -euo pipefail

kind="${1:-manual}"
if [[ ! "$kind" =~ ^[a-z-]+$ ]]; then
    echo "usage: backup.sh [daily|pre-deploy|manual]" >&2
    exit 1
fi

cd "$(dirname "$0")"

if [[ ! -f .env ]] || [[ "$(docker inspect --format '{{.State.Running}}' idlesmith-db 2>/dev/null)" != "true" ]]; then
    if [[ "$kind" == "pre-deploy" ]]; then
        echo "no database running yet, skipping the pre-deploy backup"
        exit 0
    fi
    echo "the database isn't running, nothing to back up" >&2
    exit 1
fi

set -a
source .env
set +a

dump="$(mktemp /var/tmp/idlesmith-dump.XXXXXX)"
trap 'rm -f "$dump"' EXIT

docker exec idlesmith-db pg_dump --username idlesmith --dbname idlesmith --format custom --compress 9 >"$dump"
docker exec -i idlesmith-db pg_restore --list <"$dump" >/dev/null

target="s3://$BACKUP_BUCKET/$kind/idlesmith-$(date -u +%Y%m%dT%H%M%SZ).dump"
aws s3 cp --only-show-errors "$dump" "$target"
echo "backed up the database to $target ($(du -h "$dump" | cut -f1))"
