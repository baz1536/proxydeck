# ProxyDeck

ProxyDeck manages nginx reverse-proxy hosts with free Let's Encrypt SSL through a web UI. It adds a dashboard and extra logging on top of Nginx Proxy Manager.

> **Unofficial fork** of [Nginx Proxy Manager](https://github.com/NginxProxyManager/nginx-proxy-manager) by jc21, released under the MIT licence. It is not affiliated with or endorsed by the upstream project. Report issues with this image at [baz1536/proxydeck](https://github.com/baz1536/proxydeck/issues), not upstream.

## What this fork adds

- **Dashboard:** counts of proxy, redirection, stream and 404 hosts, domains grouped by base domain, and a certificate-expiry list
- **Audit Logs** and **Logs** pages
- **Certificate webhooks:** get notified about certificate events
- **Settings** for date format and domain-grouping level

Everything else works like Nginx Proxy Manager: proxy hosts, redirections, streams, access lists, and Let's Encrypt or custom certificates.

## Quick start

```yaml
services:
  proxydeck:
    image: baz1536/proxydeck:latest
    container_name: proxydeck
    restart: unless-stopped
    ports:
      - "80:80"    # HTTP
      - "443:443"  # HTTPS
      - "81:81"    # Admin UI
    volumes:
      - ./data:/data
      - ./letsencrypt:/etc/letsencrypt
```

```bash
docker compose up -d
```

Open `http://<your-server>:81` and create your admin account on the setup screen.

Both volumes are required, and the container won't start without them. Settings and the database are stored in `/data`, and certificates in `/etc/letsencrypt`.

### Moving from Nginx Proxy Manager

ProxyDeck uses the same data layout as Nginx Proxy Manager 2.17. To switch, change the `image:` line from `jc21/nginx-proxy-manager` to `baz1536/proxydeck` and keep your existing volumes. **Back up both volumes first.** The fork adds database migrations, so going back to upstream afterwards isn't guaranteed to work.

## Tags

| Tag | Meaning |
| --- | --- |
| `latest` | Most recent release |
| `2.17.1-fork.3` | Fork release 3 based on upstream v2.17.1 |

Versions follow upstream with a fork number. Docker tags can't contain `+`, so the GitHub release `2.17.1+fork.1` is tagged `2.17.1-fork.1` here. Images are built for `linux/amd64` and `linux/arm64`.

## Links

- Source and releases: https://github.com/baz1536/proxydeck
- Upstream project: https://github.com/NginxProxyManager/nginx-proxy-manager
- Upstream setup docs (also apply here): https://nginxproxymanager.com/setup/

## Licence

MIT. Original work © jc21, fork modifications © baz1536. The full licence is included in the image at `/LICENSE`.
