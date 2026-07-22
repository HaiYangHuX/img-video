import assert from "node:assert/strict";
import test from "node:test";

import { configuredApiKeyValue, defaultConfig, hasConfiguredApiKey, withQuickApiKey } from "../src/stores/use-config-store.ts";

test("withQuickApiKey stores the key on the primary channel and legacy config field", () => {
    const next = withQuickApiKey(defaultConfig, "sk-new");

    assert.equal(next.apiKey, "sk-new");
    assert.equal(next.channels[0]?.apiKey, "sk-new");
    assert.equal(defaultConfig.apiKey, "");
    assert.equal(defaultConfig.channels[0]?.apiKey, "");
});

test("configured API key status follows any configured channel key", () => {
    const config = {
        ...defaultConfig,
        apiKey: "",
        channels: [
            { ...defaultConfig.channels[0], apiKey: "" },
            { ...defaultConfig.channels[0], id: "backup", name: "备用渠道", apiKey: "sk-backup" },
        ],
    };

    assert.equal(configuredApiKeyValue(config), "sk-backup");
    assert.equal(hasConfiguredApiKey(config), true);
});
