import { migrate as logger } from "../logger.js";

const migrateName = "domain_grouping_level_setting";

/**
 * Migrate
 *
 * @param   {Object}  knex
 * @returns {Promise}
 */
const up = async (knex) => {
	logger.info(`[${migrateName}] Migrating Up...`);

	const row = await knex("setting").where({ id: "domain-grouping-level" }).first();
	if (!row) {
		await knex("setting").insert({
			id: "domain-grouping-level",
			name: "Domain Grouping Level",
			description: "How many trailing domain labels are used to group hosts on the Dashboard",
			value: "2",
			meta: JSON.stringify({}),
		});
		logger.info(`[${migrateName}] domain-grouping-level setting added`);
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
	await knex("setting").where({ id: "domain-grouping-level" }).delete();
};

export { up, down };
