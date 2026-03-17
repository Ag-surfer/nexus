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

check "obj-1" "Python script reads CSV" \
  "test -f /home/learner/explore.py && python3 /home/learner/explore.py 2>/dev/null"

check "obj-2" "Row count is correct (10)" \
  "python3 /home/learner/explore.py 2>/dev/null | grep -q '10'"

check "obj-3" "Average score calculated" \
  "python3 /home/learner/explore.py 2>/dev/null | grep -qE '84\.6|84\.60|84.6'"

check "obj-4" "Results written to output.txt" \
  "test -f /home/learner/output.txt && grep -qE '[0-9]' /home/learner/output.txt"

echo -e "$RESULTS"
echo "RESULT:${PASSED}/${TOTAL}"
