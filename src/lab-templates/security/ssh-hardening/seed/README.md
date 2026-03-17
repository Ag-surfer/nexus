# SSH Security Hardening

## What You'll Learn
SSH is how engineers access remote servers securely. But "secure by default" is a
myth — default SSH configurations are full of holes. By the end of this lab, you'll
know how to lock down an SSH server the way a real security engineer does.

## Prerequisites
- Linux file permissions (sec-file-permissions)
- Basic text editing (vim or nano)

## Important: This Container Has No Internet
You're working entirely offline. SSH is installed and configured locally.
You will be editing the server's configuration file — not connecting to anything.

## Background
The file `/etc/ssh/sshd_config` controls how the SSH server behaves. Right now
it has insecure defaults that are common on freshly provisioned servers. There's
also a copy in your home directory (`sshd_config.insecure`) so you can see what
you started with.

Your mission is to harden `/etc/ssh/sshd_config` against real-world attacks.

## Your Objectives

### 1. Disable Root Login (25 XP)
Attackers always try to log in as root first — it's the most powerful account.
Prevent this by finding the `PermitRootLogin` directive and setting it to `no`.

Open the config file:
```
sudo vim /etc/ssh/sshd_config
```

Look for the line that starts with `PermitRootLogin` and change `yes` to `no`.

### 2. Disable Password Authentication (30 XP)
Passwords can be brute-forced. Key-based authentication cannot (when configured
correctly). Find `PasswordAuthentication` and set it to `no`.

This is one of the highest-impact security changes you can make to any SSH server.

### 3. Change the Default Port (30 XP)
Port 22 is scanned by automated bots constantly. Moving SSH to a non-standard
port (any port between 1024 and 65535) dramatically reduces the noise in your
logs. Find the `Port` directive and change it from `22` to something else.

This is called "security through obscurity" — it's not a substitute for real
security, but it's a useful layer on top.

### 4. Limit Authentication Attempts (25 XP)
Brute-force attacks try thousands of passwords. By setting `MaxAuthTries` to 3
or fewer, you limit how many guesses an attacker gets before the connection drops.

Find or add the `MaxAuthTries` directive and set it to `3`.

### 5. Generate a Key Pair (30 XP)
Since you've disabled password authentication, you need a key. Generate an
Ed25519 key pair (the modern standard — faster and more secure than RSA):

```
ssh-keygen -t ed25519 -f ~/.ssh/id_ed25519
```

Press Enter to accept the defaults. You'll get two files:
- `~/.ssh/id_ed25519` — your private key (never share this)
- `~/.ssh/id_ed25519.pub` — your public key (this goes on servers)

## Tools Available
- `vim` / `nano` — edit config files
- `ssh-keygen` — generate key pairs
- `sshd -t` — test your sshd_config for syntax errors
- `grep` — search for directives in config files

## Config File Quick Reference
All directives in `/etc/ssh/sshd_config` follow the pattern:
```
DirectiveName value
```
Lines starting with `#` are comments — they have no effect. To activate a
directive, remove the `#` from the start of the line.

## Stuck?
Ask SOCRATES for help — it can see your objectives and guide you without
giving away the answer. Or check the hints in your dashboard.
