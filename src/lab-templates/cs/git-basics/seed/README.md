# Git Version Control

## What You'll Learn
By the end of this lab, you'll know the core git workflow that every software
engineer uses every day: track changes, create branches for new work, and merge
that work back when it's ready. Git is how code is managed on every real project.

## Prerequisites
- Basic Linux commands (ls, cd, cat, mkdir)
- Understanding of files and directories

## Background
Git is a version control system. Think of it as a time machine for your code —
every commit is a snapshot you can return to. Branches let you experiment safely
without breaking working code.

The project/ directory contains three files. Your job is to start tracking them
with git.

## Your Objectives

### 1. Initialize a Repository (20 XP)
A git repository is just a directory with a hidden `.git` folder inside it.
Navigate into the `project/` directory and initialize one.

When you're done, `ls -la` should show a `.git` directory.

### 2. Make Your First Commit (25 XP)
A commit is a snapshot of your files. Before committing, you need to "stage"
the files you want to include.

The two-step process:
```
git add .
git commit -m "a message describing what changed"
```

Run `git log` after committing — you should see your commit listed.

### 3. Create a Branch (25 XP)
Branches let you work on new features without touching the main codebase.
Create a branch called `feature`:

```
git checkout -b feature
```

Run `git branch` to confirm you're now on the `feature` branch.

### 4. Make a Change and Commit It (25 XP)
On the `feature` branch, edit any file (add a comment, change some text),
then stage and commit that change.

This commit will only exist on `feature` — not on `main`. Run `git log --all`
to see commits across all branches.

### 5. Merge Back to Main (25 XP)
When your feature is ready, merge it into main:

```
git checkout main
git merge feature
```

Run `git log` on main — your feature commit should now appear here too.

## Tools Available
- `git` — version control
- `vim` / `nano` — text editors
- `cat` — view file contents
- `git log --oneline --all --graph` — visual branch history

## Common git Commands

| Command | What it does |
|---------|-------------|
| `git init` | Start a new repository |
| `git status` | See what's changed |
| `git add <file>` | Stage a file for commit |
| `git add .` | Stage all changed files |
| `git commit -m "msg"` | Save a snapshot |
| `git branch` | List branches |
| `git checkout -b name` | Create and switch to a branch |
| `git merge name` | Merge a branch into the current one |
| `git log --oneline` | See commit history |

## Stuck?
Ask SOCRATES for help — it can see your objectives and guide you without
giving away the answer. Or check the hints in your dashboard.
