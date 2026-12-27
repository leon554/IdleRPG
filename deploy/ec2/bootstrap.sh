#!/usr/bin/env bash
set -euo pipefail

REPOSITORY="leon554/IdleRPG"
APP_DIR="/opt/idlesmith"
COMPOSE_VERSION="v5.8.1"
COMPOSE_SHA256="e169103deb35aa6633a78eca0a2a0658275d573dd689a33c839c71badfa00cce"

dnf install -y docker jq dnf-automatic
systemctl enable --now docker

if [[ ! -f /swapfile ]]; then
    dd if=/dev/zero of=/swapfile bs=1M count=1024 status=none
    chmod 600 /swapfile
    mkswap /swapfile >/dev/null
    echo "/swapfile none swap sw 0 0" >>/etc/fstab
    echo "vm.swappiness=10" >/etc/sysctl.d/99-idlesmith.conf
    sysctl --quiet --load /etc/sysctl.d/99-idlesmith.conf
    swapon /swapfile
fi

install -d /usr/local/lib/docker/cli-plugins
curl -fsSL "https://github.com/docker/compose/releases/download/$COMPOSE_VERSION/docker-compose-linux-aarch64" -o /tmp/docker-compose
echo "$COMPOSE_SHA256  /tmp/docker-compose" | sha256sum --check --quiet
install -m 755 /tmp/docker-compose /usr/local/lib/docker/cli-plugins/docker-compose
rm /tmp/docker-compose

sed -i \
    -e 's/^upgrade_type *=.*/upgrade_type = security/' \
    -e 's/^apply_updates *=.*/apply_updates = yes/' \
    /etc/dnf/automatic.conf
systemctl enable --now dnf-automatic.timer

install -d -m 700 "$APP_DIR"
for file in deploy.sh compose.yml backup.sh restore.sh; do
    curl -fsSL "https://raw.githubusercontent.com/$REPOSITORY/main/deploy/ec2/$file" -o "$APP_DIR/$file"
done
chmod 700 "$APP_DIR"/*.sh

cat >/etc/systemd/system/idlesmith-backup.service <<UNIT
[Unit]
Description=Idlesmith nightly database backup
Requires=docker.service
After=docker.service

[Service]
Type=oneshot
ExecStart=$APP_DIR/backup.sh daily
UNIT

cat >/etc/systemd/system/idlesmith-backup.timer <<UNIT
[Unit]
Description=Run the Idlesmith database backup every night

[Timer]
OnCalendar=*-*-* 03:00:00 Australia/Sydney
Persistent=true

[Install]
WantedBy=timers.target
UNIT

systemctl daemon-reload
systemctl enable --now idlesmith-backup.timer

docker compose version
echo "idlesmith bootstrap complete"
