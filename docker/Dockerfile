# This is a Dockerfile intended to be built using `docker buildx`
# for multi-arch support. Building with `docker build` may have unexpected results.

# This file assumes that the frontend has been built using ./scripts/frontend-build

# Build targets:
# - default (last stage): the published image. It does NOT trust the test CA.
# - ci: the same image plus upstream's test root CA, for the CI test stack only
#   (docker-compose.ci.yml points REQUESTS_CA_BUNDLE at it). Never publish it.

ARG BASE_IMAGE=nginxproxymanager/nginx-full:certbot-node
FROM nginxproxymanager/testca AS testca
FROM $BASE_IMAGE AS production

ARG TARGETPLATFORM
ARG BUILD_VERSION
ARG BUILD_COMMIT
ARG BUILD_DATE

# See: https://github.com/just-containers/s6-overlay/blob/master/README.md
ENV SUPPRESS_NO_CONFIG_WARNING=1 \
	S6_BEHAVIOUR_IF_STAGE2_FAILS=1 \
	S6_CMD_WAIT_FOR_SERVICES_MAXTIME=0 \
	S6_FIX_ATTRS_HIDDEN=1 \
	S6_KILL_FINISH_MAXTIME=10000 \
	S6_VERBOSITY=1 \
	NODE_ENV=production \
	NPM_BUILD_VERSION="${BUILD_VERSION}" \
	NPM_BUILD_COMMIT="${BUILD_COMMIT}" \
	NPM_BUILD_DATE="${BUILD_DATE}" \
	NODE_OPTIONS="--openssl-legacy-provider"

RUN echo "fs.file-max = 65535" > /etc/sysctl.conf \
	&& apt-get update \
	&& apt-get install -y --no-install-recommends jq logrotate \
	&& apt-get clean \
	&& rm -rf /var/lib/apt/lists/*

# s6 overlay
COPY docker/scripts/install-s6 /tmp/install-s6
RUN /tmp/install-s6 "${TARGETPLATFORM}" && rm -f /tmp/install-s6

EXPOSE 80 81 443

HEALTHCHECK --interval=10s --timeout=2s --start-period=5s --retries=2 \
	CMD /usr/bin/check-health

COPY backend       /app
COPY frontend/dist /app/frontend
COPY docker/rootfs /

# MIT licence: the copyright notice and licence text must ship with the software
COPY LICENSE /LICENSE
COPY LICENSE /usr/share/doc/proxydeck/LICENSE

WORKDIR /app
# node-gyp downloads ~67MB of Node headers when sqlite3 builds from source; drop them in this layer
RUN yarn install \
	&& yarn cache clean \
	&& rm -rf /root/.cache/node-gyp /tmp/yarn--*

# Remove frontend service not required for prod, dev nginx config as well
RUN rm -rf /etc/s6-overlay/s6-rc.d/user/contents.d/frontend /etc/nginx/conf.d/dev.conf \
	&& chmod 644 /etc/logrotate.d/proxydeck

VOLUME [ "/data" ]
ENTRYPOINT [ "/init" ]

# maintainer overrides the base image's label, which names upstream's author
LABEL maintainer="baz1536" \
	org.label-schema.schema-version="1.0" \
	org.label-schema.license="MIT" \
	org.label-schema.name="proxydeck" \
	org.label-schema.description="ProxyDeck: an unofficial fork of Nginx Proxy Manager (MIT). Not affiliated with or endorsed by the upstream project." \
	org.label-schema.url="https://github.com/baz1536/proxydeck" \
	org.label-schema.vcs-url="https://github.com/baz1536/proxydeck.git" \
	org.label-schema.cmd="docker run --rm -ti baz1536/proxydeck:latest" \
	org.opencontainers.image.title="proxydeck" \
	org.opencontainers.image.description="ProxyDeck: an unofficial fork of Nginx Proxy Manager (MIT)" \
	org.opencontainers.image.licenses="MIT" \
	org.opencontainers.image.source="https://github.com/baz1536/proxydeck" \
	org.opencontainers.image.authors="baz1536"

# CI-only target: trust upstream's test CA so the CI stack can use its local ACME server.
# The CA's private key is not secret, so this must never be the published image.
FROM production AS ci
COPY --from=testca /home/step/certs/root_ca.crt /etc/ssl/certs/NginxProxyManager.crt
WORKDIR /etc/ssl/certs
RUN ln -s NginxProxyManager.crt 1d0e3f10.0 && update-ca-certificates
WORKDIR /app

# Published image: the default target, so plain builds never include the test CA
FROM production
