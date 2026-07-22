import assert from "node:assert/strict";
import test from "node:test";

import { buildGrokVideoGenerationPayload, grokVideoCreatePath, grokVideoPollPath, isGrokVideoModel, readGrokVideoCreateId, readGrokVideoPollResult } from "../src/lib/grok-video.ts";

test("Grok video requests use the xAI generations endpoint and JSON payload", () => {
    const payload = buildGrokVideoGenerationPayload(
        { size: "1280x720", vquality: "720", videoSeconds: "16" },
        "default::grok-imagine-video",
        "a neon cat walking through rain",
    );

    assert.equal(isGrokVideoModel("default::grok-imagine-video"), true);
    assert.equal(grokVideoCreatePath(), "/videos/generations");
    assert.equal(grokVideoPollPath("task/1"), "/videos/task%2F1");
    assert.deepEqual(payload, {
        model: "grok-imagine-video",
        prompt: "a neon cat walking through rain",
        duration: 15,
        aspect_ratio: "16:9",
        resolution: "720p",
    });
});

test("OpenAI-compatible grok-video model names do not use the xAI-only generations route", () => {
    assert.equal(isGrokVideoModel("default::grok-video-1.0"), false);
});

test("Grok reference images use reference_images and cap duration at 10 seconds", () => {
    const payload = buildGrokVideoGenerationPayload({ size: "1024x1792", vquality: "auto", videoSeconds: "12" }, "grok-imagine-video", "show product", ["data:image/png;base64,abc", "https://example.com/ref.png"]);

    assert.deepEqual(payload, {
        model: "grok-imagine-video",
        prompt: "show product",
        duration: 10,
        aspect_ratio: "9:16",
        resolution: "720p",
        reference_images: [{ url: "data:image/png;base64,abc" }, { url: "https://example.com/ref.png" }],
    });
});

test("Grok response helpers understand request_id and done video URL", () => {
    assert.equal(readGrokVideoCreateId({ request_id: "req-123" }), "req-123");
    assert.deepEqual(readGrokVideoPollResult({ status: "done", video: { url: "https://vidgen.x.ai/video.mp4" } }), {
        status: "completed",
        url: "https://vidgen.x.ai/video.mp4",
    });
    assert.deepEqual(readGrokVideoPollResult({ status: "expired" }), { status: "failed", error: "Grok 视频生成已过期" });
});
