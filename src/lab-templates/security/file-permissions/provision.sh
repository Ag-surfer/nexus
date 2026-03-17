#!/bin/bash
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

apt-get update -qq > /dev/null 2>&1
apt-get install -y -qq vim nano > /dev/null 2>&1

mkdir -p /home/learner
chown -R 1000:1000 /home/learner

# Set secret.txt to world-readable (student must fix this)
chmod 644 /home/learner/secret.txt

# Create the unsafe file for objective 4
echo "This file has unsafe permissions" > /tmp/unsafe
chmod 777 /tmp/unsafe

echo "PROVISION_COMPLETE"
