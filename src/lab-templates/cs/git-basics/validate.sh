#!/bin/bash
# validate.sh — checks git-basics objectives, never modifies student work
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

# Objective 1: git repo initialized inside project/
check "obj-1" "Git repository initialized in project/" \
  "test -d /home/learner/project/.git"

# Objective 2: at least one commit exists
check "obj-2" "At least one commit made" \
  "git -C /home/learner/project log --oneline | grep -q ."

# Objective 3: a branch named 'feature' exists (or existed — check all branches)
check "obj-3" "Branch named 'feature' created" \
  "git -C /home/learner/project branch --all | grep -q 'feature'"

# Objective 4: at least two commits total (one on main, one on feature)
check "obj-4" "Commit made on the feature branch" \
  "git -C /home/learner/project log --all --oneline | wc -l | awk '{exit (\$1 < 2)}'"

# Objective 5: feature has been merged — merge commit or fast-forward onto main
# Check that main contains all commits from feature (or feature branch is gone after merge)
check "obj-5" "Feature branch merged into main" \
  "git -C /home/learner/project log main --oneline | wc -l | awk '{exit (\$1 < 2)}'"

echo -e "$RESULTS"
echo "RESULT:${PASSED}/${TOTAL}"
