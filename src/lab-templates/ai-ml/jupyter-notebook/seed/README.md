# Jupyter Data Analysis

## What You'll Learn
Jupyter notebooks are the standard tool for data analysis and machine learning
experimentation. By the end of this lab, you'll be able to load real data, explore
it with pandas, visualize it with matplotlib, and export your findings — the
complete workflow used by data scientists every day.

## Prerequisites
- Python basics (aiml-python-data)
- Familiarity with running Python scripts

## Background
There's a dataset (`dataset.csv`) in your home directory containing student
performance data. Your job is to set up the tools, explore the data, and produce
two output files: a chart and a summary CSV.

The `analysis.py.starter` file is your starting point. You can work in it as a
plain Python script, or use it as a reference while working in a notebook.

## Your Objectives

### 1. Install the Dependencies (25 XP)
The data science stack doesn't come pre-installed. Install it with pip:

```
pip install jupyter pandas matplotlib numpy
```

Verify everything installed:
```
python3 -c "import jupyter_core, pandas, matplotlib, numpy; print('All good')"
```

### 2. Create a Notebook (30 XP)
Jupyter notebooks have the `.ipynb` extension. You can create one in two ways:

**Option A — launch Jupyter in the browser:**
```
jupyter notebook --ip=0.0.0.0 --port=8888 --no-browser
```
Then open the URL it prints and create a new notebook.

**Option B — create one from a script:**
```
jupyter nbconvert --to notebook --execute analysis.py.starter --output analysis.ipynb
```

Either way, you need at least one `.ipynb` file in your home directory.

### 3. Load and Explore the Dataset (35 XP)
In your notebook or in `analysis.py.starter` (fill in the TODOs), load the CSV:

```python
import pandas as pd
df = pd.read_csv('dataset.csv')
print(df.head())
print(df.describe())
```

Get familiar with the columns. `df.info()` is useful to see data types.

### 4. Create a Visualization (35 XP)
Pick a column and make a chart. Save it as `output.png`:

```python
import matplotlib.pyplot as plt
df['score'].hist()
plt.title('Score Distribution')
plt.xlabel('Score')
plt.ylabel('Count')
plt.savefig('output.png')
```

Try other chart types: `df.plot.scatter(x='col1', y='col2')`, bar charts,
or line plots. The key is that `output.png` exists when you're done.

### 5. Export Results (35 XP)
Generate summary statistics and save them to `results.csv`:

```python
summary = df.describe()
summary.to_csv('results.csv')
```

`df.describe()` gives count, mean, min, max, and percentiles for every
numeric column — the standard first look at any dataset.

## Tools Available
- `jupyter` — interactive notebook environment
- `pandas` — data loading and manipulation
- `matplotlib` — charts and visualization
- `numpy` — numerical computing
- `python3` — run scripts directly

## Dataset Structure
The `dataset.csv` file has the following columns:
- `student_id` — unique identifier
- `name` — student name
- `score` — exam score (0-100)
- `grade` — letter grade
- `hours_studied` — self-reported study hours
- `passed` — boolean outcome

## Stuck?
Ask SOCRATES for help — it can see your objectives and guide you without
giving away the answer. Or check the hints in your dashboard.
