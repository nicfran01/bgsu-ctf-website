---
name: Tailscale
category: network
summary: A free mesh VPN built on WireGuard that connects your devices and friends into a private network, with no ports opened on your router.
platforms: [linux, macos, windows]
officialUrl: https://tailscale.com/
tags: [vpn, wireguard, zero-trust, self-hosting]
---

## What It Is

Tailscale links your devices into a private network called a **tailnet**. Each device gets a private address that starts with `100.`, and the devices talk to each other over encrypted WireGuard tunnels. Both ends dial out, so you never open a port on your home router, and a port scanner looking at your home IP finds nothing.

You sign in with Google, Microsoft, GitHub, or another account. An access policy decides who can reach which device and port. The free Personal plan allows up to 6 users and is for non-commercial use.

## When To Use It

- Letting friends join a game server or a practice lab on your computer without port forwarding, as in the club's Minecraft server kit.
- Reaching your own home lab, Raspberry Pi, or practice VM from campus.
- Sharing a vulnerable practice app (such as OWASP Juice Shop in [Docker](/tools/docker)) with teammates only, never with the whole internet.
- Learning zero trust in practice: every connection is checked by who you are, not by which network you are on.

## Installation

### Linux

```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
```

`tailscale up` prints a link. Open it in a browser and sign in.

### macOS

Install Tailscale from the Mac App Store or from https://tailscale.com/download, open it, and sign in from the menu bar icon.

### Windows

Download the installer from https://tailscale.com/download, run it, and sign in from the icon in the system tray.

## Basic Usage

| Command | What it does |
| --- | --- |
| `tailscale up` | Connect this device and sign in if needed |
| `tailscale status` | List the devices in your tailnet and how you are connected to each |
| `tailscale ip -4` | Print this device's `100.x.y.z` address |
| `tailscale ping <device>` | Ping another device over Tailscale only |
| `tailscale serve 3000` | Share a local web app with your tailnet only |
| `tailscale down` | Disconnect |

With MagicDNS on (the default), you can use a device's name instead of its address, for example `http://my-laptop:3000`.

### Share one machine with a friend

Inviting a friend as a **user** puts them in your tailnet, and the default policy lets them reach every device you own. **Sharing** one device is safer: in the admin console, open **Machines**, pick the server, choose **Share**, and send the link. Your friend sees only that machine, from their own tailnet.

Then limit what shared users can reach in the access policy. This grant, from the Minecraft meeting, allows the game port and nothing else:

```json
{
  "grants": [
    { "src": ["autogroup:shared"], "dst": ["minecraft-server"], "ip": ["tcp:25565"] }
  ]
}
```

### Tag servers

Give a server a tag (for example `tag:minecraft`) instead of logging it in as yourself. A tagged device is owned by the tag, its key does not expire, and you can write rules so it cannot connect to your other devices if it is ever hacked.

## Common Pitfalls

- **Inviting instead of sharing.** A friend invited as a user can reach all your devices under the default allow-all policy. Share the one machine, and replace the default policy.
- **`tailscale funnel` is public.** `serve` shares with your tailnet, while `funnel` puts the service on the open internet. Never funnel a vulnerable lab or a game server's admin port.
- **Auth keys are passwords.** A pre-auth key adds a device to your tailnet. Make it single-use with a short expiry, keep it in a `.env` file that git ignores, and revoke it on the **Keys** page if it leaks.
- **Key expiry on servers.** Devices logged in as a person need to sign in again after the key expires. Tag servers so they stay connected.
- **Campus networks.** Tailscale usually works on restrictive networks by falling back to its encrypted relays (DERP), which is slower. `tailscale status` shows `relay` when that happens.

## References

- [Tailscale documentation](https://tailscale.com/kb)
- [Tailscale CLI reference](https://tailscale.com/docs/reference/tailscale-cli)
- [Sharing a machine](https://tailscale.com/docs/features/sharing)
- [Grants syntax](https://tailscale.com/docs/reference/syntax/grants)
- [NIST SP 800-207: Zero Trust Architecture](https://csrc.nist.gov/pubs/sp/800/207/final)
