#!/usr/bin/env bash
set -euo pipefail

export API_IMAGE="${1:?usage: deploy.sh <image-uri-with-tag> <aws-region>}"
export AWS_REGION="${2:?usage: deploy.sh <image-uri-with-tag> <aws-region>}"

cd "$(dirname "$0")"
umask 077

parameters="$(aws ssm get-parameters-by-path --path /idlesmith/prod --recursive --with-decryption --output json)"
jq -r '.Parameters[] | (.Name | split("/") | last) as $key | select($key != "CLOUDFLARE_TUNNEL_TOKEN") | "\($key)=\(.Value)"' <<<"$parameters" >api.env
jq -r '.Parameters[] | select(.Name | endswith("/CLOUDFLARE_TUNNEL_TOKEN")) | "TUNNEL_TOKEN=\(.Value)"' <<<"$parameters" >tunnel.env

registry="${API_IMAGE%%/*}"
if [[ "$registry" == *.dkr.ecr.*.amazonaws.com ]]; then
    aws ecr get-login-password | docker login --username AWS --password-stdin "$registry" >/dev/null
fi

if ! docker compose up --detach --remove-orphans --wait --wait-timeout 180; then
    docker compose logs --tail 60 api
    docker compose stop api
    exit 1
fi

docker image prune --all --force --filter label=app.idlesmith.service=api >/dev/null
echo "deployed $API_IMAGE"
