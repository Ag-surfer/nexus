#!/bin/bash
# provision.sh — idempotent setup for git-basics lab
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

apt-get update -qq > /dev/null 2>&1
apt-get install -y -qq git vim nano > /dev/null 2>&1

# Configure git identity so commits work without extra setup
git config --global user.email "learner@nexus.local" > /dev/null 2>&1
git config --global user.name "Learner" > /dev/null 2>&1
git config --global init.defaultBranch main > /dev/null 2>&1

# Create learner workspace
mkdir -p /home/learner/project
chown -R 1000:1000 /home/learner

# Ensure the project directory has no git repo — student initializes it
rm -rf /home/learner/project/.git

echo "PROVISION_COMPLETE"
