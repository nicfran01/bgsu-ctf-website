---
name: Docker
category: general
summary: Runs an app and everything it needs in an isolated container, so you can start a vulnerable lab or a full toolkit with one command.
platforms: [linux, macos, windows]
officialUrl: https://www.docker.com/
tags: [containers, docker-compose, wsl, labs]
---

## What It Is

Docker packages an app together with its libraries and settings into an **image**, and runs a copy of that image as a **container**. A container shares your computer's kernel instead of booting a whole operating system, so it is a few MB to a few GB in size and starts in seconds. When you are done, you delete it and nothing is left installed on your machine.

Four words cover most of what you need:

| Word | Meaning |
| --- | --- |
| Image | A read-only template, the recipe (for example `bkimminich/juice-shop`) |
| Container | A running copy of an image |
| Volume | A folder that survives after the container is deleted, such as challenge files or a game world |
| Compose | One YAML file that starts several containers together |

## When To Use It

- Running a deliberately vulnerable app such as OWASP Juice Shop on your own computer, where you are allowed to attack it.
- Getting a whole set of tools at once without installing them one by one, such as the [Stego Toolkit](/tools/stego-toolkit) image.
- Running Linux-only tools on macOS or Windows.
- Starting a challenge the same way as everyone else at a meeting, so "it works on my machine" stops being a problem.
- Hosting a small service, such as the club's Minecraft server kit, with pinned versions and easy rollback.

## Installation

Docker Desktop is free for personal use and education. Install it, then check it works with `docker --version`.

### Linux

Install Docker Engine from your package manager or the official instructions at https://docs.docker.com/engine/install/. On Ubuntu or Debian, the distro package works for club use:

```bash
sudo apt install docker.io docker-compose-v2
sudo usermod -aG docker "$USER"   # then log out and back in
```

### macOS

1. Download Docker Desktop from https://www.docker.com/products/docker-desktop/. Pick the **Apple Silicon** or **Intel** version to match your Mac.
2. Drag Docker.app into Applications and open it.
3. Wait until the whale icon in the menu bar stops animating.

### Windows

1. Install WSL 2 first. In an admin PowerShell, run `wsl --install`, then restart.
2. Download Docker Desktop from https://www.docker.com/products/docker-desktop/ and run the installer. Keep the WSL 2 option selected.
3. Restart if asked, open Docker Desktop, and wait for **Engine running** in the bottom left.

## Basic Usage

Check the install with a tiny test image:

```bash
docker run --rm hello-world
```

Start OWASP Juice Shop, the target from the web exploitation meeting, then open http://localhost:3000:

```bash
docker run --rm -p 127.0.0.1:3000:3000 bkimminich/juice-shop
```

`-p 127.0.0.1:3000:3000` maps port 3000 in the container to port 3000 on your computer, and only for your own machine. `--rm` deletes the container when you stop it with Ctrl+C.

Open a shell in a tools image with a folder of challenge files mounted inside it at `/data`:

```bash
docker run -it --rm -v "$PWD/steg-challenges":/data dominicbreuker/stego-toolkit /bin/bash
```

On Windows PowerShell, write the folder as `"${PWD}\steg-challenges:/data"`.

Everyday commands:

| Command | What it does |
| --- | --- |
| `docker ps` | List running containers (`-a` shows stopped ones too) |
| `docker images` | List downloaded images |
| `docker stop <name>` | Stop a container that runs in the background |
| `docker logs -f <name>` | Follow a container's output |
| `docker exec -it <name> sh` | Open a shell in a running container |
| `docker compose up -d` | Start everything in `compose.yml` in the background |
| `docker compose down` | Stop and remove what `up` started |
| `docker system prune` | Delete stopped containers and unused data to free disk space |

## Common Pitfalls

- **"Cannot connect to the Docker daemon".** Docker Desktop is not running yet. Open it and wait for the engine to start.
- **Vulnerable labs open to your whole network.** `-p 3000:3000` listens on every network interface, so anyone on the same Wi-Fi can reach the app. Bind to `127.0.0.1` as shown above when you run something meant to be hacked.
- **Mounted folder is empty.** The path before the colon in `-v` must be the real folder on your computer. Run the command from the folder that contains it, or use a full path.
- **Windows: WSL errors on first start.** Run `wsl --install` (or `wsl --update`) in an admin PowerShell and restart.
- **Apple Silicon Macs and x86-only images.** Some images, such as Stego Toolkit, are built only for Intel. Docker Desktop runs them through emulation, which works but is slower.
- **The `docker` group is root.** On Linux, anyone in the `docker` group can get root on the machine. Only add your own account.
- **Disk space.** Images add up quickly. Run `docker system prune` now and then, and `docker image rm <image>` for big images you no longer use.

## References

- [Docker documentation](https://docs.docker.com/)
- [Install Docker Desktop on Windows](https://docs.docker.com/desktop/setup/install/windows-install/)
- [Docker Desktop license](https://docs.docker.com/subscription/desktop-license/)
- [OWASP Juice Shop image](https://hub.docker.com/r/bkimminich/juice-shop)
