# Docker Containerization

## What You'll Learn
Docker is how modern software gets packaged and shipped. By the end of this lab
you'll be able to pull pre-built images, run containers, and build your own image
from a Dockerfile — the same workflow used to deploy applications at companies
like Netflix, Spotify, and Airbnb.

## Prerequisites
- Basic Linux commands
- Understanding of ports and web servers (nginx-basics helps)

## Background
A Docker image is a template. A container is a running instance of that template.
Think of it like a class and an object in programming.

This container has internet access for pulling images from Docker Hub. All other
lab environments are isolated, but Docker requires registry access to pull images.

## Your Objectives

### 1. Pull an Image (30 XP)
Docker Hub is the public registry of pre-built images. Pull the official lightweight
nginx image:

```
docker pull nginx:alpine
```

Verify it worked with:
```
docker images
```

You should see `nginx` listed with the `alpine` tag.

### 2. Run a Container (35 XP)
Run nginx in the background, mapping port 8080 on your machine to port 80 inside
the container:

```
docker run -d -p 8080:80 nginx:alpine
```

The `-d` flag runs it detached (in the background). Check it's running with:
```
docker ps
```

### 3. Build a Custom Image (45 XP)
The `Dockerfile.starter` file is your template. Rename it to `Dockerfile` and
fill in the TODOs — then build it:

```
docker build -t mysite .
```

A Dockerfile describes how to build an image layer by layer. The starter file
has comments explaining each instruction.

### 4. Run Your Custom Image (40 XP)
Stop any container already using port 8080, then run your custom image:

```
docker stop $(docker ps -q)
docker run -d -p 8080:80 mysite
```

Test it with:
```
curl http://localhost:8080
```

You should see the content from `index.html` served back.

## Tools Available
- `docker` — container engine
- `curl` — test HTTP endpoints
- `vim` / `nano` — edit your Dockerfile

## Common Docker Commands

| Command | What it does |
|---------|-------------|
| `docker pull image:tag` | Download an image |
| `docker images` | List local images |
| `docker run -d -p host:container image` | Run a container |
| `docker ps` | List running containers |
| `docker ps -a` | List all containers (including stopped) |
| `docker stop id` | Stop a running container |
| `docker build -t name .` | Build an image from a Dockerfile |
| `docker logs id` | View container output |
| `docker rm id` | Remove a stopped container |

## Stuck?
Ask SOCRATES for help — it can see your objectives and guide you without
giving away the answer. Or check the hints in your dashboard.
