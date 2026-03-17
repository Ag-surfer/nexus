#!/bin/bash
# validate.sh — checks jupyter-notebook objectives, never modifies student work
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

# Objective 1: jupyter and pandas are installed
check "obj-1" "Jupyter and pandas installed" \
  "python3 -c 'import jupyter_core; import pandas' 2>/dev/null || python3 -m jupyter --version > /dev/null 2>&1 && python3 -c 'import pandas'"

# Objective 2: at least one .ipynb file exists in the learner home
check "obj-2" "Jupyter notebook file created (.ipynb)" \
  "find /home/learner -name '*.ipynb' | grep -q ."

# Objective 3: pandas can load dataset.csv (validate the code works, not just syntax)
check "obj-3" "Dataset loaded with pandas" \
  "python3 -c \"import pandas as pd; df = pd.read_csv('/home/learner/dataset.csv'); assert len(df) > 0\""

# Objective 4: a chart image was saved
check "obj-4" "Visualization exported as image file" \
  "find /home/learner -name 'output.png' -o -name 'output.jpg' | grep -q ."

# Objective 5: results.csv was exported
check "obj-5" "Summary statistics exported to results.csv" \
  "test -f /home/learner/results.csv && python3 -c \"import pandas as pd; df = pd.read_csv('/home/learner/results.csv'); assert len(df) > 0\""

echo -e "$RESULTS"
echo "RESULT:${PASSED}/${TOTAL}"
