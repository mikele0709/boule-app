import { createRemoteJWKSet, jwtVerify } from "jose";

const ADMIN_EMAILS = ["micha3l.gr3ll@gmail.com"];
const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };

function json(data, status=200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}
async function getAccessIdentity(request, env) {
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return null;
  try {
    const issuer = `https://${env.ACCESS_TEAM_DOMAIN}`;
    const jwks = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
    const { payload } = await jwtVerify(token, jwks, { issuer, audience: env.ACCESS_AUD });
    const email = String(payload.email || "").toLowerCase();
    if (!ADMIN_EMAILS.includes(email) || payload.email_verified === false) return null;
    return { email };
  } catch { return null; }
}
async function requireAdmin(request, env) {
  return await getAccessIdentity(request, env);
}
async function loadData(env) {
  const row = await env.DB.prepare("SELECT data_json FROM app_state WHERE id = 1").first();
  if (row?.data_json) return JSON.parse(row.data_json);
  const initial = await (await env.ASSETS.fetch(new Request("https://assets.local/data.json"))).json();
  await env.DB.prepare("INSERT OR REPLACE INTO app_state (id, data_json, updated_at) VALUES (1, ?, CURRENT_TIMESTAMP)").bind(JSON.stringify(initial)).run();
  return initial;
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/data" && request.method === "GET") {
      try { return json(await loadData(env)); }
      catch (e) { return json({ error: "Daten konnten nicht geladen werden." }, 500); }
    }
    if (url.pathname === "/api/admin/whoami" && request.method === "GET") {
      const admin = await requireAdmin(request, env);
      return admin ? json({ authenticated: true, email: admin.email }) : json({ authenticated: false }, 401);
    }
    if (url.pathname === "/api/admin/data" && request.method === "PUT") {
      const admin = await requireAdmin(request, env);
      if (!admin) return json({ error: "Nicht autorisiert." }, 401);
      let body;
      try { body = await request.json(); } catch { return json({ error: "Ungültiges JSON." }, 400); }
      if (!body || !Array.isArray(body.individual) || !Array.isArray(body.teams) || !Array.isArray(body.individualDates) || !Array.isArray(body.teamDates)) {
        return json({ error: "Datenformat unvollständig." }, 400);
      }
      await env.DB.prepare("INSERT OR REPLACE INTO app_state (id, data_json, updated_at) VALUES (1, ?, CURRENT_TIMESTAMP)").bind(JSON.stringify(body)).run();
      return json({ saved: true, updatedBy: admin.email });
    }
    if (url.pathname.startsWith("/api/admin/")) return json({ error: "Nicht autorisiert." }, 401);
    return env.ASSETS.fetch(request);
  }
};
