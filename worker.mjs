const gameFiles = new Map([
  ["/index.wasm", "application/wasm"],
  ["/index.pck", "application/octet-stream"],
]);

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    const contentType = gameFiles.get(path);
    let response;

    if (contentType) {
      response = await serveGameFile(request, env, path, contentType);
    } else {
      const asset = await env.ASSETS.fetch(request);
      response = new Response(asset.body, asset);
    }

    response.headers.set("Cross-Origin-Embedder-Policy", "require-corp");
    response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
    response.headers.set("Cache-Control", "no-cache");
    return response;
  },
};

async function serveGameFile(request, env, path, contentType) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  }
  if (!env.GAME_BUILD) {
    return new Response("Game build unavailable", { status: 503 });
  }

  const key = `builds/${env.GAME_BUILD}${path}`;
  const object = request.method === "HEAD"
    ? await env.GAME_FILES.head(key)
    : await env.GAME_FILES.get(key, { onlyIf: request.headers });
  if (!object) {
    return new Response("Game file not found", { status: 404 });
  }

  const headers = {
    "Content-Type": contentType,
    "Content-Length": String(object.size),
    ETag: object.httpEtag,
  };
  if (request.method === "HEAD") {
    return new Response(null, { headers });
  }
  if (!("body" in object)) {
    const status = request.headers.has("If-Match") || request.headers.has("If-Unmodified-Since")
      ? 412
      : 304;
    return new Response(null, { status, headers: { ETag: object.httpEtag } });
  }
  return new Response(object.body, { headers });
}
