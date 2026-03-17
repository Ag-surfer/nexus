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

check "obj-1" "Nginx installed and running" \
  "systemctl is-active --quiet nginx"

check "obj-2" "Custom HTML page on port 80" \
  "curl -s --max-time 5 http://localhost:80 | grep -v 'Welcome to nginx' | grep -qi '<html'"

check "obj-3" "Virtual host on port 8080" \
  "curl -s --max-time 5 http://localhost:8080 | grep -qi '<html'"

check "obj-4" "Both endpoints respond" \
  "curl -sf --max-time 5 http://localhost:80 > /dev/null && curl -sf --max-time 5 http://localhost:8080 > /dev/null"

echo -e "$RESULTS"
echo "RESULT:${PASSED}/${TOTAL}"
