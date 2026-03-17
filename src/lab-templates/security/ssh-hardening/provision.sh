#!/bin/bash
# provision.sh — idempotent setup for ssh-hardening lab
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

apt-get update -qq > /dev/null 2>&1
apt-get install -y -qq openssh-server vim nano > /dev/null 2>&1

# Create learner workspace
mkdir -p /home/learner
chown -R 1000:1000 /home/learner

# Install a deliberately insecure sshd_config for the student to fix
# The student edits /etc/ssh/sshd_config directly (not the seed file)
cat > /etc/ssh/sshd_config << 'EOF'
# OpenSSH server configuration — THIS IS INTENTIONALLY INSECURE
# Your job is to harden this file.

Port 22
ListenAddress 0.0.0.0

HostKey /etc/ssh/ssh_host_rsa_key
HostKey /etc/ssh/ssh_host_ecdsa_key
HostKey /etc/ssh/ssh_host_ed25519_key

SyslogFacility AUTH
LogLevel INFO

LoginGraceTime 2m
PermitRootLogin yes
StrictModes yes
MaxAuthTries 6
MaxSessions 10

PubkeyAuthentication yes
AuthorizedKeysFile .ssh/authorized_keys

PasswordAuthentication yes
PermitEmptyPasswords no

ChallengeResponseAuthentication no
UsePAM yes

X11Forwarding yes
PrintMotd no

AcceptEnv LANG LC_*
Subsystem sftp /usr/lib/openssh/sftp-server
EOF

# Generate host keys if not present (idempotent)
ssh-keygen -A > /dev/null 2>&1 || true

# Do NOT start sshd — student is hardening config, not connecting to it
systemctl stop ssh 2>/dev/null || true
systemctl stop sshd 2>/dev/null || true

echo "PROVISION_COMPLETE"
