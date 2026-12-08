import assert from "node:assert/strict";
import { describe, it } from "node:test";
import internalRemoteVersion from "../internal/remote-version.js";

const { compareVersions, parseVersion } = internalRemoteVersion;

describe("remote version comparison", () => {
	it("parses fork build numbers", () => {
		assert.deepEqual(parseVersion("v2.17.1+fork.2"), [2, 17, 1, 2]);
		assert.deepEqual(parseVersion("2.16.0+fork.1"), [2, 16, 0, 1]);
		assert.deepEqual(parseVersion("V2.15.1+fork.12"), [2, 15, 1, 12]);
		assert.deepEqual(parseVersion("v2.17.1"), [2, 17, 1, 0]);
	});

	it("offers a newer fork release of the same upstream version", () => {
		assert.equal(compareVersions("v2.17.1+fork.1", "2.17.1+fork.2"), true);
	});

	it("offers a fork release based on a newer upstream version", () => {
		assert.equal(compareVersions("v2.17.1+fork.3", "2.18.0+fork.1"), true);
	});

	it("does not offer an older or equal release", () => {
		assert.equal(compareVersions("v2.17.1+fork.1", "2.16.0+fork.1"), false);
		assert.equal(compareVersions("v2.17.1+fork.1", "2.17.1+fork.1"), false);
		assert.equal(compareVersions("v2.17.1+fork.1", "v2.17.1"), false);
	});
});
