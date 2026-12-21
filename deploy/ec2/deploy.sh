#!/usr/bin/env bash
set -euo pipefail

API_IMAGE="${1:?usage: deploy.sh <image-uri-with-tag> <aws-region>}"
export AWS_REGION="${2:?usage: deploy.sh <image-uri-with-tag> <aws-region>}"

cd "$(dirname "$0")"
umask 077

parameters="$(aws ssm get-parameters-by-path --path /idlesmith/prod --recursive --with-decryption --output json)"

setting() {
    jq -r --arg key "$1" '.Parameters[] | select((.Name | split("/") | last) == $key) | .Value' <<<"$parameters"
}

password="$(setting POSTGRES_PASSWORD)"
if [[ ! "$password" =~ ^[A-Za-z0-9]{24,}$ ]]; then
    echo "POSTGRES_PASSWORD must be at least 24 letters and digits" >&2
    exit 1
fi

bucket="$(setting BACKUP_BUCKET)"
if [[ -z "$bucket" ]]; then
    echo "BACKUP_BUCKET is missing" >&2
    exit 1
fi

jq -r '.Parameters[] | (.Name | split("/") | last) as $key
    | select($key | IN("CLOUDFLARE_TUNNEL_TOKEN", "POSTGRES_PASSWORD", "BACKUP_BUCKET", "DATABASE_URL") | not)
    | "\($key)=\(.Value)"' <<<"$parameters" >api.env
echo "DATABASE_URL=postgres://idlesmith:$password@db:5432/idlesmith" >>api.env
echo "POSTGRES_PASSWORD=$password" >db.env
jq -r '.Parameters[] | select(.Name | endswith("/CLOUDFLARE_TUNNEL_TOKEN")) | "TUNNEL_TOKEN=\(.Value)"' <<<"$parameters" >tunnel.env
printf 'API_IMAGE=%s\nAWS_REGION=%s\nBACKUP_BUCKET=%s\n' "$API_IMAGE" "$AWS_REGION" "$bucket" >.env

registry="${API_IMAGE%%/*}"
if [[ "$registry" == *.dkr.ecr.*.amazonaws.com ]]; then
    aws ecr get-login-password | docker login --username AWS --password-stdin "$registry" >/dev/null
fi

./backup.sh pre-deploy

if ! docker compose up --detach --remove-orphans --wait --wait-timeout 180; then
    docker compose logs --tail 60 api db
    docker compose stop api
    exit 1
fi

docker image prune --all --force --filter label=app.idlesmith.service=api >/dev/null
echo "deployed $API_IMAGE"
