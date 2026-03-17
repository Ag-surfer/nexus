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

check "obj-1" "C source file exists" \
  "test -f /home/learner/hello.c && grep -q 'main' /home/learner/hello.c"

check "obj-2" "Program compiles successfully" \
  "cd /home/learner && gcc hello.c -o hello 2>/dev/null"

check "obj-3" "Program runs and produces output" \
  "test -x /home/learner/hello && /home/learner/hello | grep -qi 'hello'"

check "obj-4" "Program prints a name" \
  "/home/learner/hello 2>/dev/null | grep -v 'Hello, World' | grep -q '[A-Za-z]' || /home/learner/hello 2>/dev/null | grep -qi 'hello.*[a-z]'"

echo -e "$RESULTS"
echo "RESULT:${PASSED}/${TOTAL}"
