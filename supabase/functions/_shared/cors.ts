// CORS restrito às origens configuradas no secret ALLOWED_ORIGINS
// (lista separada por vírgula, ex.: "https://seu-app.vercel.app,http://localhost:8080").
// Sem o secret, só origens locais de desenvolvimento são aceitas.
const DEFAULT_ORIGINS = ["http://localhost:8080", "http://localhost:5173"];

export function corsHeadersFor(req: Request): Record<string, string> {
  const configured = (Deno.env.get("ALLOWED_ORIGINS") ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  const allowed = configured.length > 0 ? configured : DEFAULT_ORIGINS;
  const origin = req.headers.get("Origin") ?? "";
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    Vary: "Origin",
  };
  if (allowed.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}
