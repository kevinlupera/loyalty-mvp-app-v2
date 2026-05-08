export default defineEventHandler(async (event) => {
  const { R2 } = event.context.cloudflare.env;
  const path = getRouterParam(event, 'path');
  const key = `qr/${path}`;
  const obj = await R2.get(key);
  if (!obj) throw createError({ statusCode: 404 });
  setResponseHeader(event, 'Content-Type', obj.httpMetadata?.contentType ?? 'image/svg+xml');
  setResponseHeader(event, 'Cache-Control', 'public, max-age=86400');
  return sendStream(event, obj.body);
});
