#!/bin/bash
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

apt-get update -qq > /dev/null 2>&1
apt-get install -y -qq gcc make vim nano > /dev/null 2>&1

mkdir -p /home/learner
chown -R 1000:1000 /home/learner

echo "PROVISION_COMPLETE"
