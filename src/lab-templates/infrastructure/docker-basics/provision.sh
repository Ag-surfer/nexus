#!/bin/bash
# provision.sh — idempotent setup for docker-basics lab
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

apt-get update -qq > /dev/null 2>&1
apt-get install -y -qq docker.io curl > /dev/null 2>&1

# Start Docker daemon (OrbStack handles this natively)
systemctl start docker 2>/dev/null || true

# Add learner to docker group so sudo is not required
usermod -aG docker learner 2>/dev/null || true

# Create learner workspace
mkdir -p /home/learner
chown -R 1000:1000 /home/learner

# Do NOT pre-pull images — pulling is objective 1
echo "PROVISION_COMPLETE"
