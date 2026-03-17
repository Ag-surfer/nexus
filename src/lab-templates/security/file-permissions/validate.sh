#!/bin/bash
PASSED=0
TOTAL=4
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

check "obj-1" "secret.txt is owner-only (600)" \
  "test $(stat -c '%a' /home/learner/secret.txt) = '600'"

check "obj-2" "shared directory with group write (770)" \
  "test -d /home/learner/shared && test $(stat -c '%a' /home/learner/shared) = '770'"

check "obj-3" "Executable script exists" \
  "find /home/learner -name '*.sh' -perm -u+x | grep -q '.sh'"

check "obj-4" "Unsafe file permissions fixed (644 or stricter)" \
  "test -f /tmp/unsafe && test $(stat -c '%a' /tmp/unsafe) -le 644"

echo -e "$RESULTS"
echo "RESULT:${PASSED}/${TOTAL}"
