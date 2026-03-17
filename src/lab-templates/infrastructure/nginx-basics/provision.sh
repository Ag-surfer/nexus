#!/bin/bash
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

apt-get update -qq > /dev/null 2>&1
apt-get install -y -qq nginx curl vim nano net-tools procps > /dev/null 2>&1

mkdir -p /home/learner
chown -R 1000:1000 /home/learner

systemctl stop nginx 2>/dev/null || true
rm -f /var/www/html/index.nginx-debian.html

echo "PROVISION_COMPLETE"
