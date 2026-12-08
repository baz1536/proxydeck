import fs from "node:fs";
import errs from "../lib/error.js";
import { ssl as logger } from "../logger.js";
import settingModel from "../models/setting.js";
import internalAuditLog from "./audit-log.js";
import internalNginx from "./nginx.js";

const internalSetting = {
	/**
	 * @param  {Access}  access
	 * @param  {Object}  data
	 * @param  {String}  data.id
	 * @return {Promise}
	 */
	update: (access, data) => {
		return access
			.can("settings:update", data.id)
			.then((/*access_data*/) => {
				return internalSetting.get(access, { id: data.id });
			})
			.then((row) => {
				if (row.id !== data.id) {
					// Sanity check that something crazy hasn't happened
					throw new errs.InternalValidationError(
						`Setting could not be updated, IDs do not match: ${row.id} !== ${data.id}`,
					);
				}

				return settingModel.query().where({ id: data.id }).patch(data);
			})
			.then(() => {
				return internalSetting.get(access, {
					id: data.id,
				});
			})
			.then((row) => {
				if (row.id === "default-site") {
					// write the html if we need to
					if (row.value === "html") {
						fs.writeFileSync("/data/nginx/default_www/index.html", row.meta.html, { encoding: "utf8" });
					}

					// Configure nginx
					return internalNginx
						.deleteConfig("default")
						.then(() => {
							return internalNginx.generateConfig("default", row);
						})
						.then(() => {
							return internalNginx.test();
						})
						.then(() => {
							return internalNginx.reload();
						})
						.then(() => {
							return row;
						})
						.catch((/*err*/) => {
							internalNginx
								.deleteConfig("default")
								.then(() => {
									return internalNginx.test();
								})
								.then(() => {
									return internalNginx.reload();
								})
								.then(() => {
									// I'm being slack here I know..
									throw new errs.ValidationError("Could not reconfigure Nginx. Please check logs.");
								});
						});
				}
				return row;
			});
	},

	/**
	 * @param  {Access}   access
	 * @param  {Object}   data
	 * @param  {String}   data.id
	 * @return {Promise}
	 */
	get: (access, data) => {
		return access
			.can("settings:get", data.id)
			.then(() => {
				return settingModel.query().where("id", data.id).first();
			})
			.then((row) => {
				if (row) {
					return row;
				}
				throw new errs.ItemNotFoundError(data.id);
			});
	},

	/**
	 * This will only count the settings
	 *
	 * @param   {Access}  access
	 * @returns {*}
	 */
	getCount: (access) => {
		return access
			.can("settings:list")
			.then(() => {
				return settingModel.query().count("id as count").first();
			})
			.then((row) => {
				return Number.parseInt(row.count, 10);
			});
	},

	/**
	 * All settings
	 *
	 * @param   {Access}  access
	 * @returns {Promise}
	 */
	getAll: (access) => {
		return access.can("settings:list").then(() => {
			return settingModel.query().orderBy("description", "ASC");
		});
	},

	/**
	 * Fires a one-off test payload at the given webhook url/headers, using
	 * whatever values are currently in the form - not necessarily saved yet.
	 *
	 * @param  {Access}  access
	 * @param  {Object}  data
	 * @param  {String}  data.url
	 * @param  {String}  [data.header_key]
	 * @param  {String}  [data.header_value]
	 * @param  {String}  [data.instance_name]
	 * @return {Promise}
	 */
	testWebhook: async (access, data) => {
		await access.can("settings:update", "certificate-webhook");

		if (!/^https?:\/\//i.test(data.url)) {
			throw new errs.ValidationError("Webhook URL must use http or https");
		}

		const headers = { "Content-Type": "application/json" };
		if (data.header_key && data.header_value) {
			headers[data.header_key] = data.header_value;
		}

		const now = new Date();
		const tz = process.env.TZ || "UTC";
		const payload = {
			eventType: "test",
			timestamp: now.toISOString(),
			timestampHuman: now.toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short", timeZone: tz }),
			source: data.instance_name || "nginx-proxy-manager",
			data: {
				message: "This is a test webhook from Nginx Proxy Manager",
			},
		};

		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(), 10000);

		try {
			const res = await fetch(data.url, {
				method: "POST",
				headers,
				body: JSON.stringify(payload),
				signal: controller.signal,
			});

			await internalAuditLog.add(access, {
				action: "webhook-fired",
				object_type: "certificate-webhook",
				object_id: 0,
				meta: {
					eventType: "test",
					url: data.url,
					httpStatus: res.status,
				},
			});

			if (!res.ok) {
				throw new errs.ValidationError(`Webhook endpoint returned HTTP ${res.status}`);
			}
			return { success: true };
		} catch (err) {
			if (err instanceof errs.ValidationError) {
				throw err;
			}
			logger.warn(`Failed to test webhook: ${err.message}`);
			// The reason stays in the log: refused, timed out and DNS failure would map the internal network
			throw new errs.ValidationError("Could not reach webhook endpoint");
		} finally {
			clearTimeout(timeout);
		}
	},
};

export default internalSetting;
