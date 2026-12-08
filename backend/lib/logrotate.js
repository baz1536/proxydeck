import { existsSync } from "node:fs";

export const LOGROTATE_CONFIG = "/etc/logrotate.d/proxydeck";

// The image shipped this file before the rename. Upstream's docs tell users to customise log
// rotation by mounting their own file here, so a file at this path is a user's config and wins.
export const LEGACY_LOGROTATE_CONFIG = "/etc/logrotate.d/nginx-proxy-manager";

/**
 * The logrotate config to run: a user's mount at the legacy path if there is one, else the image's own.
 *
 * @param {(path: string) => boolean} [exists]
 * @returns {string}
 */
export const logrotateConfigPath = (exists = existsSync) =>
	exists(LEGACY_LOGROTATE_CONFIG) ? LEGACY_LOGROTATE_CONFIG : LOGROTATE_CONFIG;
