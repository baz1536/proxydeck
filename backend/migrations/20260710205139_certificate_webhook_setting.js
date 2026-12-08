import { migrate as logger } from "../logger.js";

const migrateName = "certificate_webhook_setting";

/**
 * Migrate
 *
 * @param   {Object}  knex
 * @returns {Promise}
 */
const up = async (knex) => {
	logger.info(`[${migrateName}] Migrating Up...`);

	const row = await knex("setting").where({ id: "certificate-webhook" }).first();
	if (!row) {
		await knex("setting").insert({
			id: "certificate-webhook",
			name: "Certificate Webhook",
			description: "Notify a webhook URL when a certificate is issued, renewed or fails",
			value: "",
			meta: JSON.stringify({ header_key: "", header_value: "", instance_name: "" }),
		});
		logger.info(`[${migrateName}] certificate-webhook setting added`);
	}
};

/**
 * Undo Migrate
 *
 * @param   {Object}  knex
 * @returns {Promise}
 */
const down = async (knex) => {
	logger.info(`[${migrateName}] Migrating Down...`);
	await knex("setting").where({ id: "certificate-webhook" }).delete();
};

export { up, down };
