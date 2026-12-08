@AGENTS.md

# ProxyDeck fork: read this first

`AGENTS.md` above is **upstream's** file, kept unchanged so upstream merges stay clean.
This repo is **ProxyDeck**, an unofficial fork of Nginx Proxy Manager. Where the rules
below conflict with `AGENTS.md`, these win.

## What this repo is

- Public repo `baz1536/proxydeck`, the fork's only repo. Upstream is the `upstream`
  remote (`NginxProxyManager/nginx-proxy-manager`).
- Published as the Docker image `baz1536/proxydeck` on Docker Hub (`linux/amd64`, `linux/arm64`).
- Fork-only features: dashboard (host counts, domains by base domain, certificate expiry),
  Audit Logs and Logs pages, certificate webhooks, date-format and domain-grouping settings.

## How this repo came about (2026-12-08)

- The fork was developed privately as an Nginx Proxy Manager fork, up to `2.17.1+fork.1`.
- To publish it, it was rebranded **ProxyDeck** and given a fresh public history: upstream's
  history up to `v2.17.1`, plus one commit holding the whole fork. Earlier fork history
  isn't in this repo.
- Before publishing:
  - the licence was added to the image and the copyright lines updated
  - image labels, footer links and the update check were pointed at this repo
  - personal domains were removed from UI examples
  - the deploy and SBOM workflows were ported, with private hosts moved into secrets
- First release: GitHub release `2.17.1+fork.1` and Docker Hub `baz1536/proxydeck:2.17.1-fork.1`.
  The image name `npm-fork` was considered and dropped before anything was published under it.
- The maintainer's own servers now run `baz1536/proxydeck:latest` from Docker Hub. The
  workflow no longer pushes to a private registry.

## Differences from AGENTS.md

- **Branch:** work on `main`; there is no `develop` here. Commit and push only when the
  user asks in the moment.
- **GitHub Actions are used:** `.github/workflows/release.yml` and `sbom.yml`, unlike
  upstream, which runs CI on Jenkins.
- **PR template, Jenkins and upstream review-bot notes** apply only to PRs offered back to upstream.
- **Version bumps are ours:** the fork owns `.version` and the `version` fields in
  `backend/package.json` and `frontend/package.json`.

## Versioning and releases

- Version format: `<upstream version>+fork.<n>`, e.g. `2.17.1+fork.1`. Bump `n` for fork
  changes; reset it to 1 when merging a new upstream release.
- Docker tags can't contain `+`, so the workflow publishes `2.17.1-fork.1` and `latest`.
- GitHub release tags have no leading `v` (`2.17.1+fork.1`). The in-app update check
  (`backend/internal/remote-version.js`) reads this repo's latest GitHub release and
  compares the fork number too. Create a GitHub release for every published version, or
  users won't be told about it.
- **Every push to `main` triggers `release.yml`:** it builds the image, pushes it to
  Docker Hub, syncs the Docker Hub overview and redeploys the maintainer's Portainer
  stacks. Put `[skip deploy]` in the head commit message for changes that shouldn't
  release (docs, CI, instructions), and `[skip build]` to skip only the build.
- The Docker Hub overview comes from `docker/DOCKERHUB.md`. Edit that file, not the Docker Hub page.

## Public-repo hygiene (important)

This repo and its Actions logs are public.

- Never commit private hostnames, IPs, local paths, personal emails or credentials.
  Examples in code and UI use `example.com`.
- Private hosts reach the workflows as **secrets**, not vars, so they're masked in logs.
  Don't `echo` or `cat` API responses in workflow steps; print only HTTP status codes.
- Commit as the GitHub noreply identity already set in this repo's `git config`, never a
  personal email.

## Branding and licence

- The UI says "ProxyDeck" and uses `frontend/public/images/proxydeck-*.svg`. Don't bring
  back the Nginx Proxy Manager name or logo as this app's identity.
- Keep the attribution: `LICENSE` keeps the original MIT line plus the fork's line, the
  image ships it at `/LICENSE`, and the footer credits Nginx Proxy Manager and jc21.
- `README.md` opens with a fork notice above upstream's README. Keep it at the top.
- **Never publish the `ci` Dockerfile target.** It trusts upstream's test root CA
  (`NginxProxyManager.crt`), whose private key isn't secret. The default target, which is
  what the release workflow builds, must not contain it. Upstream merges may add it back:
  check after each merge.
- The `maintainer` label is overridden in the Dockerfile because the base image names
  upstream's author.

## Merging a new upstream release

1. `git fetch upstream --tags` and merge the upstream release tag into `main`.
2. Resolve conflicts in favour of the fork for branding (`SiteHeader.tsx`, `SiteFooter.tsx`,
   `Login`, `Setup`, `index.html`, `docker/rootfs/var/www/html/index.html`), the
   `Dockerfile` labels and `COPY LICENSE` lines, `remote-version.js` and the README fork notice.
3. Set the version to `<new upstream>+fork.1` in `.version`, `backend/package.json` and
   `frontend/package.json`, and update the tag example in `docker/DOCKERHUB.md`.
4. Run the checks below, then push (which releases) and create the GitHub release.

## Local tooling

`yarn` may not be on `PATH`. Run the project binaries directly:

```bash
cd backend && node_modules/.bin/biome lint && node --test test/
```

```bash
cd frontend && node_modules/.bin/biome lint && node_modules/.bin/tsc && node_modules/.bin/vite build
```

Some frontend tests call `yarn` internally (`npx --yes yarn@1` works as a shim).

- New UI strings go in `frontend/src/locale/src/en.json`, **and** in `et.json` and `vi.json`:
  tests require those two locales to have every English key.
- The container won't start without both `/data` and `/etc/letsencrypt` mounted.

Private, machine-specific notes (deploy hosts, credentials locations, stack details) are in
`CLAUDE.local.md`. It isn't committed; never copy its contents into committed files.
