# Nginx from Scratch

## What You'll Learn
By the end of this lab, you'll be able to install, configure, and serve
web content using Nginx — the web server that powers 30% of the internet.

## Prerequisites
- Comfortable with basic Linux commands (ls, cd, cat, vim)
- Understanding of files and directories

## Your Objectives

### 1. Install and Start Nginx (30 XP)
Install the Nginx web server and get it running.
When it's working, `curl http://localhost` should show a response.

### 2. Serve Your Own Page (40 XP)
Replace the default page with your own HTML. There's a starter file:
`index.html.starter` — rename it and put it in the right place.
Hint: web servers serve files from a specific directory.

### 3. Create a Virtual Host (50 XP)
Configure a second site on port 8080. Nginx calls these "server blocks."
Create a config file, enable it, and reload Nginx.

### 4. Verify Everything (30 XP)
Use `curl` to confirm both ports respond correctly.

## Tools Available
- `nginx` — the web server
- `curl` — test HTTP requests
- `vim` / `nano` — text editors

## Stuck?
Ask SOCRATES for help — it can guide you without giving away the answer.

Good luck! 🌿
