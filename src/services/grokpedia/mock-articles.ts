/**
 * Grokpedia seed articles — 5 detailed technical articles with real content,
 * code examples, [[wikilinks]] to each other, and realistic source data.
 */

// ---------------------------------------------------------------------------
// Article content
// ---------------------------------------------------------------------------

const TCP_IP_CONTENT = `## Overview

TCP/IP is the foundational protocol suite that powers all modern internet communication. It defines how data is packetized, addressed, routed, and delivered between hosts across heterogeneous networks. The suite is named after its two most important protocols: the **Transmission Control Protocol (TCP)** and the **Internet Protocol (IP)**.

Understanding TCP/IP is prerequisite knowledge for working with [[Docker Container Networking]], configuring firewalls, or debugging latency problems in distributed systems.

## The Four-Layer Model

TCP/IP is often described using a four-layer model (as opposed to the seven-layer OSI model):

| Layer | Name | Examples |
|-------|------|----------|
| 4 | Application | HTTP, DNS, SSH, SMTP |
| 3 | Transport | TCP, UDP |
| 2 | Internet | IP, ICMP, ARP |
| 1 | Network Access | Ethernet, Wi-Fi, fiber |

Each layer encapsulates data from the layer above, adding its own header. This is called **encapsulation**. When a packet arrives, each layer strips its header and passes the payload upward — **decapsulation**.

## TCP: Reliable, Ordered, Connection-Oriented

TCP guarantees delivery and ordering via a three-way handshake and acknowledgment mechanism:

\`\`\`
Client                Server
  |--- SYN ----------->|    "I want to connect, my seq=100"
  |<-- SYN-ACK --------|    "OK, your seq+1=101, my seq=200"
  |--- ACK ----------->|    "Acknowledged, your seq+1=201"
  |                    |    [connection established]
\`\`\`

TCP uses a **sliding window** for flow control — the sender can have multiple unacknowledged packets in flight. The window size adapts dynamically (TCP congestion control: slow start, congestion avoidance, fast retransmit).

\`\`\`bash
# Inspect TCP connections and their states
ss -tnp                      # Linux: show TCP sockets with process info
netstat -an | grep ESTABLISHED  # macOS: show established connections
tcpdump -i eth0 tcp port 80  # Capture HTTP traffic (requires root)
\`\`\`

## IP Addressing

IPv4 addresses are 32-bit numbers written in dotted-decimal notation. CIDR notation (/24) specifies the network prefix length:

\`\`\`
192.168.1.0/24 — the /24 means 24 bits are the network part
                 → 2^8 = 256 addresses (192.168.1.0 – 192.168.1.255)
                 → 2^8 - 2 = 254 usable hosts (subtract network + broadcast)
\`\`\`

Private address ranges (RFC 1918) — not routable on the public internet:
- \`10.0.0.0/8\` — Class A private (16.7M addresses)
- \`172.16.0.0/12\` — Class B private (1M addresses)
- \`192.168.0.0/16\` — Class C private (65k addresses)

## Related Topics

See also: [[SSH Key Management]] for securing connections over TCP/IP, and [[Docker Container Networking]] for how containers build virtual networks on top of these primitives.`;

const GIT_BRANCHING_CONTENT = `## Overview

A branching strategy is a set of conventions your team follows for creating, naming, merging, and deleting Git branches. The right strategy depends on your team size, release cadence, and deployment model. Poor branching hygiene causes merge conflicts, broken main branches, and coordination overhead.

The most widely adopted strategies in 2024 are **GitHub Flow** (simple, for continuous deployment) and **GitFlow** (structured, for release-based software). Both build on the same Git primitives — the difference is convention, not capability.

## GitHub Flow: Simple and Continuous

GitHub Flow uses a single long-lived branch (\`main\`) and short-lived feature branches. Every change goes through a pull request before merging.

\`\`\`bash
# Start a new feature
git checkout main && git pull
git checkout -b feature/user-authentication

# Work, commit often
git add -p                          # stage hunks interactively
git commit -m "add JWT middleware"

# Push and open a PR
git push -u origin feature/user-authentication
# → open PR on GitHub, request review

# After merge, clean up
git checkout main && git pull
git branch -d feature/user-authentication
\`\`\`

**Rules:**
1. \`main\` is always deployable
2. Branch from \`main\`, merge back to \`main\`
3. PRs are required — no direct pushes to \`main\`
4. Deploy after every merge (or use feature flags for incomplete work)

**Best for:** web apps with continuous deployment, small teams, SaaS.

## GitFlow: Structured Release Management

GitFlow adds two additional long-lived branches (\`develop\` and \`release/*\`) for teams that ship versioned releases.

\`\`\`
main       ←─────────────────────── v1.0 ── v1.1 ──▶
                                     ↑       ↑
develop    ───────────────────────▶ rc ────▶ rc ────▶
               ↑           ↑
feature/A ─────┘   feature/B ──────┘
\`\`\`

\`\`\`bash
# Feature branch off develop
git checkout develop
git checkout -b feature/payment-flow

# Release branch when feature-complete
git checkout develop
git checkout -b release/1.2.0
# ... stabilize, fix bugs ...
git checkout main && git merge release/1.2.0
git tag v1.2.0
git checkout develop && git merge release/1.2.0
\`\`\`

**Best for:** mobile apps, desktop software, libraries with semver releases.

## Commit Message Conventions

Consistent commit messages enable automated changelogs and make \`git log\` useful:

\`\`\`
feat: add OAuth2 login with Google          ← new feature
fix: prevent null pointer in auth middleware ← bug fix
docs: update API authentication guide        ← documentation
refactor: extract token validation logic     ← refactoring (no behavior change)
test: add coverage for edge cases in login   ← tests only
chore: update dependencies to latest patch   ← maintenance
\`\`\`

The **Conventional Commits** spec (conventionalcommits.org) formalizes this and enables tools like \`semantic-release\` to automate versioning.

## Related Topics

See also [[SSH Key Management]] for authenticating Git over SSH, and [[Python Virtual Environments]] for isolating dependencies in projects you version with Git.`;

const SSH_KEY_CONTENT = `## Overview

SSH (Secure Shell) uses asymmetric cryptography to authenticate connections without transmitting passwords. You generate a key pair: a **private key** (never leaves your machine) and a **public key** (placed on any server you want to access). The server uses your public key to issue a challenge; only your private key can correctly respond.

Understanding SSH key management is foundational for [[Git Branching Strategies]] workflows (GitHub/GitLab SSH authentication) and for hardening servers described in [[TCP/IP Fundamentals]]-based network configurations.

## Key Generation

\`\`\`bash
# Generate an Ed25519 key (preferred — smaller, faster, more secure than RSA-2048)
ssh-keygen -t ed25519 -C "your@email.com"
# Prompts: filename (~/.ssh/id_ed25519), passphrase (use one!)

# For legacy systems that don't support Ed25519, use RSA-4096
ssh-keygen -t rsa -b 4096 -C "your@email.com"

# Inspect the generated files
ls -la ~/.ssh/
# id_ed25519      ← PRIVATE key — permissions must be 600
# id_ed25519.pub  ← PUBLIC key — safe to share
\`\`\`

**Always use a passphrase.** If someone steals your private key file, the passphrase is the last line of defense. Use \`ssh-agent\` to avoid typing it repeatedly:

\`\`\`bash
eval "$(ssh-agent -s)"          # start the agent
ssh-add ~/.ssh/id_ed25519       # add key to agent (prompts for passphrase once)
ssh-add -l                      # list loaded keys
\`\`\`

## Deploying Keys to Servers

\`\`\`bash
# Copy your public key to a server (requires password auth to be enabled temporarily)
ssh-copy-id -i ~/.ssh/id_ed25519.pub user@server.example.com

# Manual equivalent — append to authorized_keys
cat ~/.ssh/id_ed25519.pub | ssh user@server "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys"

# Verify permissions on the server (SSH is strict about this)
ssh user@server "chmod 700 ~/.ssh && chmod 600 ~/.ssh/authorized_keys"
\`\`\`

## SSH Config for Multiple Keys

\`~/.ssh/config\` lets you define per-host settings, making multi-key environments manageable:

\`\`\`
# ~/.ssh/config

Host github.com
  HostName github.com
  User git
  IdentityFile ~/.ssh/id_ed25519_github

Host work-server
  HostName 10.0.1.50
  User deploy
  IdentityFile ~/.ssh/id_ed25519_work
  Port 2222

Host *
  AddKeysToAgent yes
  IdentitiesOnly yes          # only use keys explicitly listed above
  ServerAliveInterval 60
\`\`\`

## Hardening SSH Server Configuration

\`\`\`bash
# /etc/ssh/sshd_config — critical security settings

PermitRootLogin no               # never allow root SSH
PasswordAuthentication no        # keys only — disable passwords
PubkeyAuthentication yes
AuthorizedKeysFile .ssh/authorized_keys

MaxAuthTries 3                   # lock out after 3 failed attempts
LoginGraceTime 20                # 20 seconds to complete auth

AllowUsers deploy webmaster      # whitelist specific users
# AllowGroups ssh-users          # or whitelist by group

Protocol 2                       # only SSH protocol version 2
\`\`\`

After editing, validate the config before restarting: \`sshd -t\` (test config), then \`systemctl restart sshd\`.`;

const DOCKER_NETWORKING_CONTENT = `## Overview

Docker networking controls how containers communicate with each other and the outside world. Every container gets its own network namespace (it sees only its own interfaces), and Docker provides virtual networks that bridge containers together. Understanding Docker networking is essential before working with multi-service applications, Kubernetes, or any production container deployment.

This article builds on [[TCP/IP Fundamentals]] — container networking is TCP/IP virtualized inside a Linux host. The same subnet math, routing tables, and port concepts apply.

## The Default Networks

\`\`\`bash
docker network ls
# NETWORK ID     NAME      DRIVER    SCOPE
# abc123         bridge    bridge    local    ← default for new containers
# def456         host      host      local
# ghi789         none      null      local
\`\`\`

**bridge** — containers on the same bridge can communicate via IP. Docker creates a virtual bridge (\`docker0\`) and assigns each container a \`veth\` pair.

\`\`\`bash
# Inspect the default bridge
docker network inspect bridge
# Shows: subnet (172.17.0.0/16), gateway (172.17.0.1), connected containers

# Containers on the default bridge communicate by IP, not name
docker run -d --name app1 nginx
docker run -it --rm busybox ping 172.17.0.2    # works
docker run -it --rm busybox ping app1          # fails — no DNS on default bridge
\`\`\`

## User-Defined Networks (Best Practice)

Always create named networks for your applications. User-defined networks provide **automatic DNS** — containers can reach each other by name.

\`\`\`bash
# Create an isolated network for a web app
docker network create --driver bridge --subnet 10.10.0.0/24 webapp-net

# Attach containers to it
docker run -d --name db    --network webapp-net postgres:16
docker run -d --name api   --network webapp-net my-api:latest
docker run -d --name nginx --network webapp-net -p 80:80 nginx

# Now containers can reach each other by name
docker exec api ping db         # "db" resolves to the postgres container's IP
docker exec api ping nginx      # name-based routing via Docker's embedded DNS
\`\`\`

## Port Mapping

\`\`\`bash
# -p HOST_PORT:CONTAINER_PORT
docker run -d -p 8080:80 nginx   # localhost:8080 → container:80

# Bind to specific interface (security best practice — don't expose to 0.0.0.0)
docker run -d -p 127.0.0.1:5432:5432 postgres   # only reachable from localhost

# Inspect port mappings
docker port my-container
docker inspect my-container | jq '.[0].NetworkSettings.Ports'
\`\`\`

## Docker Compose Networking

Docker Compose automatically creates a network per project and connects all services to it:

\`\`\`yaml
# docker-compose.yml
services:
  db:
    image: postgres:16
    # No ports exposed — only reachable by other services in this compose project

  api:
    build: .
    environment:
      DATABASE_URL: postgresql://db:5432/myapp  # "db" is the DNS name
    ports:
      - "3000:3000"   # only the API is exposed to the host

  nginx:
    image: nginx
    ports:
      - "80:80"
    depends_on:
      - api
\`\`\`

## Network Isolation for Security

Container networking lets you enforce **least-privilege network access** — databases should not be reachable from the internet. See also [[SSH Key Management]] for securing administrative access to the host itself.

\`\`\`bash
# Attach one container to multiple networks (DMZ pattern)
docker network create frontend-net
docker network create backend-net
docker run -d --name nginx --network frontend-net nginx
docker network connect backend-net nginx          # nginx bridges both networks
docker run -d --name db    --network backend-net postgres  # db only on backend
\`\`\``;

const PYTHON_VENV_CONTENT = `## Overview

A Python virtual environment is an isolated directory tree that contains a specific Python interpreter and a set of installed packages. It solves the **dependency hell** problem: project A needs Django 4.2 while project B needs Django 3.2, and without isolation, one of them will break.

Virtual environments are the first tool every Python developer should learn. They are relevant whether you're doing [[Git Branching Strategies]]-style version-controlled projects or data science work.

## Creating and Activating Environments

Python 3.3+ ships with \`venv\` in the standard library:

\`\`\`bash
# Create a virtual environment in the current directory
python3 -m venv .venv           # .venv is the conventional name

# Activate it (changes your PATH to use the venv's Python and pip)
source .venv/bin/activate       # Linux/macOS
.venv\\Scripts\\activate         # Windows (PowerShell: .venv\\Scripts\\Activate.ps1)

# Your prompt changes to show the active venv:
# (.venv) $

# Deactivate
deactivate

# Verify you're using the venv's Python
which python                    # should show .venv/bin/python
python --version
pip list                        # packages in THIS venv only
\`\`\`

## Managing Dependencies

**Always pin your dependencies** for reproducible environments:

\`\`\`bash
# Install packages
pip install fastapi uvicorn pydantic

# Freeze the exact versions to requirements.txt
pip freeze > requirements.txt
# fastapi==0.111.0
# uvicorn==0.30.1
# pydantic==2.7.4
# ...transitive dependencies...

# Recreate the same environment on another machine
pip install -r requirements.txt
\`\`\`

For development vs. production dependencies, use two files:

\`\`\`bash
# requirements.txt        — production dependencies only
# requirements-dev.txt    — includes testing and dev tools

# requirements-dev.txt
-r requirements.txt          # include all production deps
pytest==8.2.0
pytest-cov==5.0.0
black==24.4.2
ruff==0.4.7
mypy==1.10.0
\`\`\`

## pyproject.toml (Modern Approach)

For libraries and packages, \`pyproject.toml\` is the modern standard (PEP 517/518):

\`\`\`toml
[project]
name = "my-package"
version = "1.0.0"
requires-python = ">=3.11"
dependencies = [
    "fastapi>=0.111",
    "pydantic>=2.7",
]

[project.optional-dependencies]
dev = [
    "pytest>=8.2",
    "black>=24.4",
    "mypy>=1.10",
]

[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"
\`\`\`

\`\`\`bash
# Install with extras
pip install -e ".[dev]"         # editable install with dev extras
\`\`\`

## Using \`uv\` for Fast Dependency Resolution

\`uv\` (from Astral) is a drop-in replacement for pip/venv that is 10-100x faster:

\`\`\`bash
# Install uv
curl -LsSf https://astral.sh/uv/install.sh | sh

# Create and activate a venv (same as python -m venv)
uv venv
source .venv/bin/activate

# Install packages (much faster than pip)
uv pip install fastapi uvicorn

# Sync from requirements.txt
uv pip sync requirements.txt
\`\`\`

## Docker and Virtual Environments

When containerizing Python apps (see [[Docker Container Networking]]), you generally do NOT need a virtual environment inside Docker — the container itself provides isolation. A minimal Dockerfile:

\`\`\`dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
\`\`\``;

// ---------------------------------------------------------------------------
// Article metadata
// ---------------------------------------------------------------------------

export interface MockArticle {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  domain: string;
  tags: string[];
  confidence: number;
  status: string;
  generatedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface MockSource {
  articleId: string;
  url: string;
  title: string;
  siteName: string;
  snippet: string;
  sourceType: string;
  fetchedAt: string;
  citationIndex: number;
}

export const MOCK_ARTICLES: MockArticle[] = [
  {
    id: "grok-tcpip-001",
    slug: "tcp-ip-fundamentals",
    title: "TCP/IP Fundamentals",
    summary:
      "The foundational protocol suite powering all internet communication — covering the four-layer model, TCP connection establishment, IP addressing, CIDR notation, and practical tools for inspecting network traffic.",
    content: TCP_IP_CONTENT,
    domain: "infrastructure",
    tags: ["networking", "tcp", "ip", "protocols", "osi-model"],
    confidence: 92,
    status: "published",
    generatedBy: "seed",
    createdAt: "2026-03-01T10:00:00.000Z",
    updatedAt: "2026-03-01T10:00:00.000Z",
  },
  {
    id: "grok-git-002",
    slug: "git-branching-strategies",
    title: "Git Branching Strategies",
    summary:
      "A practical comparison of GitHub Flow and GitFlow branching models — when to use each, how to implement them, and how to write consistent commit messages that enable automated changelogs.",
    content: GIT_BRANCHING_CONTENT,
    domain: "cs",
    tags: ["git", "version-control", "workflow", "github-flow", "gitflow"],
    confidence: 88,
    status: "published",
    generatedBy: "seed",
    createdAt: "2026-03-03T14:00:00.000Z",
    updatedAt: "2026-03-03T14:00:00.000Z",
  },
  {
    id: "grok-ssh-003",
    slug: "ssh-key-management",
    title: "SSH Key Management",
    summary:
      "How SSH asymmetric authentication works, how to generate Ed25519 keys, deploy them to servers, manage multiple keys with ~/.ssh/config, and harden sshd for production.",
    content: SSH_KEY_CONTENT,
    domain: "security",
    tags: ["ssh", "keys", "authentication", "hardening", "cryptography"],
    confidence: 95,
    status: "published",
    generatedBy: "seed",
    createdAt: "2026-03-05T09:00:00.000Z",
    updatedAt: "2026-03-05T09:00:00.000Z",
  },
  {
    id: "grok-docker-net-004",
    slug: "docker-container-networking",
    title: "Docker Container Networking",
    summary:
      "How Docker virtualizes networking — bridge networks, user-defined networks with DNS, port mapping, Docker Compose networking, and multi-network isolation patterns for security.",
    content: DOCKER_NETWORKING_CONTENT,
    domain: "infrastructure",
    tags: ["docker", "networking", "containers", "compose", "bridge"],
    confidence: 90,
    status: "published",
    generatedBy: "seed",
    createdAt: "2026-03-08T11:00:00.000Z",
    updatedAt: "2026-03-08T11:00:00.000Z",
  },
  {
    id: "grok-python-venv-005",
    slug: "python-virtual-environments",
    title: "Python Virtual Environments",
    summary:
      "How to create isolated Python environments with venv, manage dependencies with pip and pyproject.toml, use the fast uv tool, and integrate correctly with Docker containers.",
    content: PYTHON_VENV_CONTENT,
    domain: "ai-ml",
    tags: ["python", "virtualenv", "packages", "pip", "uv", "dependencies"],
    confidence: 87,
    status: "published",
    generatedBy: "seed",
    createdAt: "2026-03-10T16:00:00.000Z",
    updatedAt: "2026-03-10T16:00:00.000Z",
  },
];

export const MOCK_SOURCES: MockSource[] = [
  // TCP/IP sources
  {
    articleId: "grok-tcpip-001",
    url: "https://www.reddit.com/r/networking/comments/tcp_ip_explained",
    title: "ELI5: How does TCP/IP actually work?",
    siteName: "r/networking",
    snippet: "Think of IP as the address on an envelope and TCP as the guarantee that all pages of your letter arrive in order.",
    sourceType: "reddit",
    fetchedAt: "2026-03-01T09:00:00.000Z",
    citationIndex: 1,
  },
  {
    articleId: "grok-tcpip-001",
    url: "https://stackoverflow.com/questions/14027907/what-is-tcp-ip",
    title: "What is TCP/IP and why does it matter?",
    siteName: "Stack Overflow",
    snippet: "TCP/IP is a suite of communication protocols used to interconnect network devices on the internet.",
    sourceType: "stackoverflow",
    fetchedAt: "2026-03-01T09:00:00.000Z",
    citationIndex: 2,
  },
  {
    articleId: "grok-tcpip-001",
    url: "https://news.ycombinator.com/item?id=12345",
    title: "Beej's Guide to Network Programming — Show HN",
    siteName: "Hacker News",
    snippet: "Beej's guide remains the best practical introduction to socket programming and TCP/IP internals after 20 years.",
    sourceType: "hackernews",
    fetchedAt: "2026-03-01T09:00:00.000Z",
    citationIndex: 3,
  },
  // Git branching sources
  {
    articleId: "grok-git-002",
    url: "https://www.reddit.com/r/git/comments/branching_strategies",
    title: "What branching strategy does your team use in 2024?",
    siteName: "r/git",
    snippet: "We switched from GitFlow to GitHub Flow last year and never looked back. Much simpler with CI/CD.",
    sourceType: "reddit",
    fetchedAt: "2026-03-03T13:00:00.000Z",
    citationIndex: 1,
  },
  {
    articleId: "grok-git-002",
    url: "https://dev.to/github-flow-vs-gitflow",
    title: "GitHub Flow vs GitFlow: Which One Should You Use?",
    siteName: "DEV.to",
    snippet: "GitHub Flow is ideal for teams doing continuous deployment. GitFlow shines for versioned desktop or mobile apps.",
    sourceType: "devto",
    fetchedAt: "2026-03-03T13:00:00.000Z",
    citationIndex: 2,
  },
  {
    articleId: "grok-git-002",
    url: "https://stackoverflow.com/questions/18514270/what-is-gitflow",
    title: "What is the GitFlow workflow?",
    siteName: "Stack Overflow",
    snippet: "GitFlow is a branching model for Git that uses feature branches, a develop branch, and release branches.",
    sourceType: "stackoverflow",
    fetchedAt: "2026-03-03T13:00:00.000Z",
    citationIndex: 3,
  },
  // SSH sources
  {
    articleId: "grok-ssh-003",
    url: "https://www.reddit.com/r/sysadmin/comments/ssh_keys_best_practices",
    title: "SSH key management best practices for teams",
    siteName: "r/sysadmin",
    snippet: "Always use Ed25519, always use a passphrase, use ssh-agent to avoid typing it, and rotate keys annually.",
    sourceType: "reddit",
    fetchedAt: "2026-03-05T08:00:00.000Z",
    citationIndex: 1,
  },
  {
    articleId: "grok-ssh-003",
    url: "https://stackoverflow.com/questions/11612855/ssh-key-authentication",
    title: "How does SSH key-based authentication work?",
    siteName: "Stack Overflow",
    snippet: "SSH key authentication uses public-key cryptography. The server has your public key; your private key proves your identity.",
    sourceType: "stackoverflow",
    fetchedAt: "2026-03-05T08:00:00.000Z",
    citationIndex: 2,
  },
  {
    articleId: "grok-ssh-003",
    url: "https://news.ycombinator.com/item?id=67890",
    title: "Why I switched all my servers to Ed25519 SSH keys",
    siteName: "Hacker News",
    snippet: "Ed25519 keys are shorter, generate faster, sign faster, and are considered more secure than RSA-2048.",
    sourceType: "hackernews",
    fetchedAt: "2026-03-05T08:00:00.000Z",
    citationIndex: 3,
  },
  // Docker networking sources
  {
    articleId: "grok-docker-net-004",
    url: "https://www.reddit.com/r/docker/comments/container_networking_explained",
    title: "Docker networking explained for beginners",
    siteName: "r/docker",
    snippet: "The key insight: user-defined networks get DNS for free. The default bridge network does not. Always create named networks.",
    sourceType: "reddit",
    fetchedAt: "2026-03-08T10:00:00.000Z",
    citationIndex: 1,
  },
  {
    articleId: "grok-docker-net-004",
    url: "https://stackoverflow.com/questions/22111060/difference-between-expose-and-publish-in-docker",
    title: "What is the difference between EXPOSE and -p in Docker?",
    siteName: "Stack Overflow",
    snippet: "EXPOSE is documentation only. -p (or --publish) actually maps the port and makes it accessible from the host.",
    sourceType: "stackoverflow",
    fetchedAt: "2026-03-08T10:00:00.000Z",
    citationIndex: 2,
  },
  {
    articleId: "grok-docker-net-004",
    url: "https://dev.to/docker-compose-networking",
    title: "Docker Compose Networking: A Complete Guide",
    siteName: "DEV.to",
    snippet: "Docker Compose creates a default network per project. Services can reach each other by service name.",
    sourceType: "devto",
    fetchedAt: "2026-03-08T10:00:00.000Z",
    citationIndex: 3,
  },
  // Python venv sources
  {
    articleId: "grok-python-venv-005",
    url: "https://www.reddit.com/r/python/comments/virtualenvs_explained",
    title: "Why do I need a virtual environment? A beginner's explanation",
    siteName: "r/python",
    snippet: "Without virtualenvs, pip installs globally and eventually two projects will need conflicting versions of the same package.",
    sourceType: "reddit",
    fetchedAt: "2026-03-10T15:00:00.000Z",
    citationIndex: 1,
  },
  {
    articleId: "grok-python-venv-005",
    url: "https://stackoverflow.com/questions/41573587/what-is-the-difference-between-venv-pyvenv-pyenv",
    title: "What is the difference between venv, pyvenv, pyenv, virtualenv?",
    siteName: "Stack Overflow",
    snippet: "venv is built into Python 3.3+. Use it. virtualenv is the older third-party version. pyenv manages Python versions.",
    sourceType: "stackoverflow",
    fetchedAt: "2026-03-10T15:00:00.000Z",
    citationIndex: 2,
  },
  {
    articleId: "grok-python-venv-005",
    url: "https://news.ycombinator.com/item?id=34567",
    title: "uv: An Extremely Fast Python Package Installer — Show HN",
    siteName: "Hacker News",
    snippet: "uv is 10-100x faster than pip. It resolves, downloads, and installs in seconds what pip takes minutes for.",
    sourceType: "hackernews",
    fetchedAt: "2026-03-10T15:00:00.000Z",
    citationIndex: 3,
  },
];
