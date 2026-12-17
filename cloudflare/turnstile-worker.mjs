const origins = new Set(["https://artesiafloor.com", "https://www.artesiafloor.com"]);
const hosts = new Set(["artesiafloor.com", "www.artesiafloor.com"]);

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const allowed = origins.has(origin);
    const headers = {"Content-Type":"application/json; charset=utf-8", "Cache-Control":"no-store", "Vary":"Origin", "X-Content-Type-Options":"nosniff"};
    if (allowed) {
      headers["Access-Control-Allow-Origin"] = origin;
      headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
      headers["Access-Control-Allow-Headers"] = "Content-Type";
    }
    const reply = (status, data) => new Response(JSON.stringify(data), {status, headers});
    const {pathname} = new URL(request.url);
    if (pathname !== "/config" && pathname !== "/verify") return reply(404,{ok:false});
    if (!allowed) return reply(403,{ok:false});
    if (request.method === "OPTIONS") return new Response(null,{status:204,headers});
    if (!env.TURNSTILE_SITE_KEY || !env.TURNSTILE_SECRET_KEY) return reply(503,{ok:false});
    if (pathname === "/config" && request.method === "GET") return reply(200,{sitekey:env.TURNSTILE_SITE_KEY});
    if (pathname !== "/verify" || request.method !== "POST") return reply(405,{ok:false});
    if (!(request.headers.get("Content-Type") || "").startsWith("application/json")) return reply(415,{ok:false});
    let payload;
    try {
      if (Number(request.headers.get("Content-Length")) > 4096) return reply(413,{ok:false});
      const raw = await request.text();
      if (raw.length > 4096) return reply(413,{ok:false});
      payload = JSON.parse(raw);
    } catch { return reply(400,{ok:false}); }
    const token = payload?.token;
    if (typeof token !== "string" || !token || token.length > 2048) return reply(400,{ok:false});
    try {
      const data = new URLSearchParams({secret:env.TURNSTILE_SECRET_KEY,response:token});
      const ip = request.headers.get("CF-Connecting-IP");
      if (ip) data.set("remoteip",ip);
      const verify = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method:"POST",body:data,signal:AbortSignal.timeout(10000)
      });
      if (!verify.ok) return reply(502,{ok:false});
      const result = await verify.json();
      if (result.success !== true || !hosts.has(result.hostname) ||
          result.hostname !== new URL(origin).hostname || result.action !== "quote") return reply(403,{ok:false});
      return reply(200,{ok:true});
    } catch { return reply(502,{ok:false}); }
  }
};
