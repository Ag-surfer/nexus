# Linux File Permissions

## What You'll Learn
File permissions are the first line of defense on any Linux system. By the end of
this lab, you'll understand who can read, write, and execute files — and how to
control it.

**This container has NO internet.** Everything you need is already here.

## Your Objectives

### 1. Protect a Secret (25 XP)
The file `secret.txt` contains sensitive data, but it's currently readable
by everyone. Fix that — only the owner should be able to read and write it.

Use `ls -la secret.txt` to see current permissions.

### 2. Create a Shared Space (30 XP)
Create a directory called `shared` where both the owner and group members can
read, write, and enter — but others cannot.

### 3. Make a Script Executable (25 XP)
Create a simple bash script (any name ending in `.sh`). It should print something
when run. Then make it executable so you can run it with `./yourscript.sh`.

### 4. Fix an Unsafe File (30 XP)
There's a file at `/tmp/unsafe` that's world-writable (anyone can modify it).
That's a security risk. Fix its permissions so only the owner can write to it.

## Key Concepts
- **Owner**: The user who created the file
- **Group**: A set of users who share access
- **Others**: Everyone else
- **r** = read, **w** = write, **x** = execute
- `chmod 644 file` = owner rw, group r, others r
- `chmod 700 dir` = owner rwx, nobody else

## Tools Available
- `ls -la` — show detailed file permissions
- `chmod` — change permissions
- `chown` — change ownership
- `stat` — detailed file info

## Stuck?
Ask SOCRATES for help — it can guide you through permissions step by step.

Good luck! 🌿
