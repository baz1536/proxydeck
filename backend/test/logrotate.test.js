import assert from "node:assert/strict";
import { test } from "node:test";
import { LEGACY_LOGROTATE_CONFIG, LOGROTATE_CONFIG, logrotateConfigPath } from "../lib/logrotate.js";

test("uses the image's own config when nothing is mounted at the legacy path", () => {
	assert.equal(
		logrotateConfigPath(() => false),
		LOGROTATE_CONFIG,
	);
});

test("uses a config mounted at the legacy path", () => {
	assert.equal(
		logrotateConfigPath((path) => path === LEGACY_LOGROTATE_CONFIG),
		LEGACY_LOGROTATE_CONFIG,
	);
});
