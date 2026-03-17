#!/bin/bash
# validate.sh — checks docker-basics objectives, never modifies student work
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

# Objective 1: nginx:alpine image pulled
check "obj-1" "nginx:alpine image pulled" \
  "docker images --format '{{.Repository}}:{{.Tag}}' | grep -q 'nginx:alpine'"

# Objective 2: a container is currently running (from any image)
check "obj-2" "A container is running" \
  "docker ps --format '{{.ID}}' | grep -q ."

# Objective 3: a custom image named 'mysite' exists
check "obj-3" "Custom image 'mysite' built" \
  "docker images --format '{{.Repository}}' | grep -q 'mysite'"

# Objective 4: the custom image's container serves content on port 8080
check "obj-4" "Custom image serves content on port 8080" \
  "curl -sf --max-time 5 http://localhost:8080 | grep -qi '<html'"

echo -e "$RESULTS"
echo "RESULT:${PASSED}/${TOTAL}"
