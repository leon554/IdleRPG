interface Env {
    ASSETS: { fetch(request: Request): Promise<Response> };
}

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        const response = await env.ASSETS.fetch(request);
        const isHtml = response.headers.get("content-type")?.startsWith("text/html") ?? false;
        if (response.ok && !isHtml) return response;
        return new Response("Not found", {
            status: 404,
            headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
        });
    },
};
