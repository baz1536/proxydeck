import https from "node:https";
import { ProxyAgent } from "proxy-agent";
import { debug, remoteVersion as logger } from "../logger.js";
import pjson from "../package.json" with { type: "json" };

// This fork publishes its own releases (tags like "2.17.1+fork.2"), so check those rather than upstream's.
// Upstream releases won't include the fork's features, so offering them as an "update" would be wrong.
const VERSION_URL = "https://api.github.com/repos/baz1536/proxydeck/releases/latest";

const internalRemoteVersion = {
	cache_timeout: 1000 * 60 * 15, // 15 minutes
	last_result: null,
	last_fetch_time: null,

	/**
	 * Fetch the latest version info, using a cached result if within the cache timeout period.
	 * @return {Promise<{current: string, latest: string, update_available: boolean}>} Version info
	 */
	get: async () => {
		if (
			!internalRemoteVersion.last_result ||
			!internalRemoteVersion.last_fetch_time ||
			Date.now() - internalRemoteVersion.last_fetch_time > internalRemoteVersion.cache_timeout
		) {
			const raw = await internalRemoteVersion.fetchUrl(VERSION_URL);
			const data = JSON.parse(raw);
			internalRemoteVersion.last_result = data;
			internalRemoteVersion.last_fetch_time = Date.now();
		} else {
			debug(logger, "Using cached remote version result");
		}

		const latestVersion = internalRemoteVersion.last_result.tag_name;
		const currentVersion = `v${pjson.version.split("-").shift()}`;
		return {
			current: currentVersion,
			latest: latestVersion,
			update_available: internalRemoteVersion.compareVersions(currentVersion, latestVersion),
		};
	},

	fetchUrl: (url) => {
		const agent = new ProxyAgent();
		const headers = {
			"User-Agent": `ProxyDeck v${pjson.version}`,
		};

		return new Promise((resolve, reject) => {
			logger.info(`Fetching ${url}`);
			return https
				.get(url, { agent, headers }, (res) => {
					res.setEncoding("utf8");
					let raw_data = "";
					res.on("data", (chunk) => {
						raw_data += chunk;
					});
					res.on("end", () => {
						resolve(raw_data);
					});
				})
				.on("error", (err) => {
					reject(err);
				});
		});
	},

	/**
	 * Parse "v2.17.1+fork.2" / "2.17.1" into [major, minor, revision, fork]. Prerelease
	 * suffixes (-beta) are ignored; a missing fork number counts as 0.
	 * @param {string} version
	 * @return {number[]}
	 */
	parseVersion: (version) => {
		const [core, build = ""] = String(version).trim().replace(/^v/i, "").split("-")[0].split("+");
		const parts = core.split(".").map((n) => Number.parseInt(n, 10) || 0);
		const fork = /^fork\.(\d+)$/i.exec(build);
		return [parts[0] || 0, parts[1] || 0, parts[2] || 0, fork ? Number.parseInt(fork[1], 10) : 0];
	},

	compareVersions: (current, latest) => {
		const currentParts = internalRemoteVersion.parseVersion(current);
		const latestParts = internalRemoteVersion.parseVersion(latest);

		for (let i = 0; i < currentParts.length; i++) {
			if (latestParts[i] > currentParts[i]) return true;
			if (latestParts[i] < currentParts[i]) return false;
		}
		return false;
	},
};

export default internalRemoteVersion;
