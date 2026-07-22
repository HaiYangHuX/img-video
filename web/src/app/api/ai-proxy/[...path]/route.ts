import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const AI_PROXY_TIMEOUT_MS = 120000;
const REQUEST_HEADERS = ["authorization", "content-type", "accept", "openai-organization", "openai-project", "x-goog-api-key"];
const RESPONSE_HEADERS = ["content-type", "cache-control", "content-disposition", "x-request-id"];

type RouteContext = {
    params: Promise<{ path?: string[] }> | { path?: string[] };
};

export async function GET(request: NextRequest, context: RouteContext) {
    return proxyAiRequest(request, context);
}

export async function POST(request: NextRequest, context: RouteContext) {
    return proxyAiRequest(request, context);
}

export async function PUT(request: NextRequest, context: RouteContext) {
    return proxyAiRequest(request, context);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
    return proxyAiRequest(request, context);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
    return proxyAiRequest(request, context);
}

export async function OPTIONS() {
    return new Response(null, { status: 204 });
}

async function proxyAiRequest(request: NextRequest, context: RouteContext) {
    const target = await targetUrl(request, context);
    if (target instanceof Response) return target;

    const headers = requestHeaders(request.headers);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), AI_PROXY_TIMEOUT_MS);

    try {
        const body = request.method === "GET" || request.method === "HEAD" ? undefined : await request.arrayBuffer();
        const response = await fetch(target, {
            method: request.method,
            headers,
            body: body?.byteLength ? body : undefined,
            signal: controller.signal,
        });
        if (response.status >= 500) {
            console.warn("[ai-proxy] upstream-status", response.status, request.method, target.toString());
        }
        const nextHeaders = responseHeaders(response.headers);
        nextHeaders.set("x-ai-proxy-source", "upstream");
        return new Response(request.method === "HEAD" ? null : response.body, {
            status: response.status,
            headers: nextHeaders,
        });
    } catch (error) {
        console.warn("[ai-proxy] fetch-error", describeFetchError(error));
        if (error instanceof Error && error.name === "AbortError") return new Response("AI proxy timeout", { status: 504, headers: { "x-ai-proxy-source": "local-timeout" } });
        return new Response(error instanceof Error ? error.message : "AI proxy error", { status: 502, headers: { "x-ai-proxy-source": "local-fetch-error" } });
    } finally {
        clearTimeout(timer);
    }
}

function describeFetchError(error: unknown) {
    if (!(error instanceof Error)) return error;
    const cause = error.cause;
    if (!cause || typeof cause !== "object") return { name: error.name, message: error.message };
    const details = cause as { name?: unknown; message?: unknown; code?: unknown };
    return {
        name: error.name,
        message: error.message,
        causeName: details.name,
        causeMessage: details.message,
        causeCode: details.code,
    };
}

async function targetUrl(request: NextRequest, context: RouteContext) {
    const baseUrl = (process.env.AI_PROXY_BASE_URL || "").trim().replace(/\/+$/, "");
    if (!baseUrl) return new Response("Missing AI_PROXY_BASE_URL", { status: 500 });

    let target: URL;
    try {
        target = new URL(baseUrl);
    } catch {
        return new Response("Invalid AI_PROXY_BASE_URL", { status: 500 });
    }
    if (target.protocol !== "http:" && target.protocol !== "https:") return new Response("Unsupported AI proxy target", { status: 500 });

    const params = await context.params;
    const path = (params.path || []).map(encodeURIComponent).join("/");
    const basePath = target.pathname.replace(/\/+$/, "");
    target.pathname = `${basePath}/${path}`.replace(/\/{2,}/g, "/");
    target.search = request.nextUrl.search;
    return target;
}

function requestHeaders(headers: Headers) {
    const result = new Headers();
    // The target is fixed by env so this local route cannot be abused as an arbitrary proxy.
    REQUEST_HEADERS.forEach((key) => {
        const value = headers.get(key);
        if (value) result.set(key, value);
    });
    return result;
}

function responseHeaders(headers: Headers) {
    const result = new Headers();
    RESPONSE_HEADERS.forEach((key) => {
        const value = headers.get(key);
        if (value) result.set(key, value);
    });
    return result;
}
