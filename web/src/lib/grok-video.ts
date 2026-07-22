export type GrokVideoGenerationConfig = {
    size: string;
    vquality: string;
    videoSeconds: string;
};

export type GrokVideoGenerationPayload = {
    model: string;
    prompt: string;
    duration: number;
    aspect_ratio?: string;
    resolution: string;
    reference_images?: Array<{ url: string }>;
};

export type GrokVideoPollResult = { status: "pending" } | { status: "completed"; url: string } | { status: "failed"; error: string };

const CHANNEL_MODEL_SEPARATOR = "::";
const GROK_REFERENCE_IMAGE_LIMIT = 7;
const GROK_ASPECT_RATIOS = ["16:9", "9:16", "1:1", "4:3", "3:4", "3:2", "2:3"] as const;

export function isGrokVideoModel(model: string) {
    const value = grokModelName(model).toLowerCase();
    // Only xAI Imagine video models use /videos/generations; gateway models like grok-video-1.0 stay on the OpenAI-compatible /videos route.
    return value === "grok-imagine-video" || value.startsWith("grok-imagine-video-");
}

export function grokVideoCreatePath() {
    return "/videos/generations";
}

export function grokVideoPollPath(taskId: string) {
    return `/videos/${encodeURIComponent(taskId)}`;
}

export function buildGrokVideoGenerationPayload(config: GrokVideoGenerationConfig, model: string, prompt: string, referenceImageUrls: string[] = []): GrokVideoGenerationPayload {
    const referenceImages = referenceImageUrls.slice(0, GROK_REFERENCE_IMAGE_LIMIT).filter(Boolean).map((url) => ({ url }));
    const payload: GrokVideoGenerationPayload = {
        model: grokModelName(model),
        prompt,
        duration: normalizeGrokVideoDuration(config.videoSeconds, referenceImages.length > 0),
        resolution: normalizeGrokVideoResolution(config.vquality),
    };
    const aspectRatio = normalizeGrokAspectRatio(config.size);
    if (aspectRatio) payload.aspect_ratio = aspectRatio;
    // xAI's reference-to-video API expects URL/data-url strings in JSON, not multipart file fields.
    if (referenceImages.length) payload.reference_images = referenceImages;
    return payload;
}

export function readGrokVideoCreateId(payload: unknown) {
    const data = unwrapGrokEnvelope(payload, "Grok 视频接口没有返回任务 ID");
    const requestId = stringValue(data.request_id) || stringValue(data.id);
    if (!requestId) throw new Error("Grok 视频接口没有返回任务 ID");
    return requestId;
}

export function readGrokVideoPollResult(payload: unknown): GrokVideoPollResult {
    const data = unwrapGrokEnvelope(payload, "Grok 视频接口没有返回任务状态");
    const status = stringValue(data.status).toLowerCase();
    if (status === "done" || status === "completed" || status === "succeeded") {
        const url = stringValue(recordValue(data.video)?.url) || stringValue(data.video_url) || stringValue(recordValue(data.output)?.url);
        return url ? { status: "completed", url } : { status: "failed", error: "Grok 任务成功但没有返回视频 URL" };
    }
    if (status === "failed" || status === "cancelled" || status === "expired") {
        const message = stringValue(recordValue(data.error)?.message) || stringValue(data.error) || (status === "expired" ? "Grok 视频生成已过期" : "Grok 视频生成失败");
        return { status: "failed", error: message };
    }
    return { status: "pending" };
}

function normalizeGrokVideoDuration(value: string, hasReferenceImages: boolean) {
    const seconds = Math.floor(Number(value) || 6);
    return Math.max(1, Math.min(hasReferenceImages ? 10 : 15, seconds));
}

function normalizeGrokVideoResolution(value: string) {
    const resolution = String(value || "").trim().toLowerCase().replace(/p$/, "");
    if (resolution === "480" || resolution === "low") return "480p";
    if (resolution === "1080") return "1080p";
    return "720p";
}

function normalizeGrokAspectRatio(value: string) {
    const size = String(value || "").trim().toLowerCase();
    if (!size || size === "auto" || size === "adaptive") return undefined;
    if ((GROK_ASPECT_RATIOS as readonly string[]).includes(size)) return size;
    const match = size.match(/^(\d+)x(\d+)$/);
    if (!match) return "16:9";
    const width = Number(match[1]);
    const height = Number(match[2]);
    if (!width || !height) return "16:9";
    const ratio = width / height;
    return GROK_ASPECT_RATIOS.reduce((best, item) => (Math.abs(aspectRatioValue(item) - ratio) < Math.abs(aspectRatioValue(best) - ratio) ? item : best), "16:9" as (typeof GROK_ASPECT_RATIOS)[number]);
}

function aspectRatioValue(value: (typeof GROK_ASPECT_RATIOS)[number]) {
    const [width, height] = value.split(":").map(Number);
    return width / height;
}

function grokModelName(value: string) {
    const index = value.indexOf(CHANNEL_MODEL_SEPARATOR);
    return (index >= 0 ? value.slice(index + CHANNEL_MODEL_SEPARATOR.length) : value).trim();
}

function unwrapGrokEnvelope(payload: unknown, emptyMessage: string): Record<string, unknown> {
    const data = recordValue(payload);
    if (!data) throw new Error(emptyMessage);
    if (typeof data.code === "number") {
        if (data.code !== 0) throw new Error(stringValue(data.msg) || "请求失败");
        const envelopeData = recordValue(data.data);
        if (!envelopeData) throw new Error(emptyMessage);
        return envelopeData;
    }
    return data;
}

function recordValue(value: unknown): Record<string, unknown> | null {
    return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function stringValue(value: unknown) {
    return typeof value === "string" ? value : "";
}
