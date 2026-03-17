#!/bin/bash
set -euo pipefail

mkdir -p /home/learner
chown -R 1000:1000 /home/learner

echo "PROVISION_COMPLETE"
