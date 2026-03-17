#!/bin/bash
# provision.sh — idempotent setup for jupyter-notebook lab
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

# Install system dependencies for matplotlib (requires a display/backend)
apt-get update -qq > /dev/null 2>&1
apt-get install -y -qq libfreetype6 libpng16-16 > /dev/null 2>&1 || true

# Upgrade pip quietly
pip install --upgrade pip --quiet > /dev/null 2>&1

# Do NOT pre-install jupyter/pandas — installing them is objective 1
# Pre-install only what's needed for the environment to work
pip install --quiet setuptools wheel > /dev/null 2>&1

# Create learner workspace
mkdir -p /home/learner
chown -R 1000:1000 /home/learner

# Set matplotlib to use non-interactive backend (no display needed)
mkdir -p /home/learner/.config/matplotlib
cat > /home/learner/.config/matplotlib/matplotlibrc << 'EOF'
backend : Agg
EOF
chown -R 1000:1000 /home/learner/.config

echo "PROVISION_COMPLETE"
