#!/bin/bash
# validate.sh — checks ssh-hardening objectives, never modifies student work
PASSED=0
TOTAL=5
RESULTS=""

check() {
  local id="$1" desc="$2" cmd="$3"
  if eval "$cmd" > /dev/null 2>&1; then
    RESULTS="${RESULTS}PASS:${id}:${desc}\n"
    PASSED=$((PASSED+1))
  else
    RESULTS="${RESULTS}FAIL:${id}:${desc}\n"
  fi
}

# Objective 1: PermitRootLogin set to no
check "obj-1" "Root login disabled (PermitRootLogin no)" \
  "grep -E '^\s*PermitRootLogin\s+no' /etc/ssh/sshd_config"

# Objective 2: PasswordAuthentication set to no
check "obj-2" "Password authentication disabled" \
  "grep -E '^\s*PasswordAuthentication\s+no' /etc/ssh/sshd_config"

# Objective 3: Port is not 22 (any other valid port is accepted)
check "obj-3" "SSH port changed from default 22" \
  "grep -E '^\s*Port\s+[0-9]+' /etc/ssh/sshd_config | grep -qv '^\s*Port\s*22\s*$'"

# Objective 4: MaxAuthTries is 3 or fewer
check "obj-4" "MaxAuthTries set to 3 or fewer" \
  "grep -E '^\s*MaxAuthTries\s+[0-9]+' /etc/ssh/sshd_config | awk '{exit (\$2 > 3)}'"

# Objective 5: SSH key pair generated for learner
check "obj-5" "SSH key pair generated" \
  "ls /home/learner/.ssh/id_* 2>/dev/null | grep -qv '.pub$' || ls /home/learner/.ssh/id_* 2>/dev/null | grep -q '.'"

echo -e "$RESULTS"
echo "RESULT:${PASSED}/${TOTAL}"
