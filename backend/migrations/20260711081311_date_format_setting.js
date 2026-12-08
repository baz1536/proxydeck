import { migrate as logger } from "../logger.js";

const migrateName = "date_format_setting";

/**
 * Migrate
 *
 * @param   {Object}  knex
 * @returns {Promise}
 */
const up = async (knex) => {
	logger.info(`[${migrateName}] Migrating Up...`);

	const row = await knex("setting").where({ id: "date-format" }).first();
	if (!row) {
		await knex("setting").insert({
			id: "date-format",
			name: "Date Format",
			description: "How dates and times are displayed throughout the interface",
			value: "dd/MM/yyyy HH:mm:ss",
			meta: JSON.stringify({}),
		});
		logger.info(`[${migrateName}] date-format setting added`);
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
	await knex("setting").where({ id: "date-format" }).delete();
};

export { up, down };
