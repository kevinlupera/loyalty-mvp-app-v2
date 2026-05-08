const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export default defineEventHandler(async (event) => {
  const { R2 } = event.context.cloudflare.env;
  const env = event.context.cloudflare.env as Env;

  const parts = await readMultipartFormData(event);
  if (!parts?.length) throw createError({ statusCode: 400, statusMessage: 'No file uploaded' });

  const filePart = parts.find((p) => p.name === 'file');
  if (!filePart?.data) throw createError({ statusCode: 400, statusMessage: 'Field "file" missing' });

  const contentType = filePart.type ?? 'application/octet-stream';
  if (!ALLOWED_TYPES.includes(contentType)) {
    throw createError({ statusCode: 415, statusMessage: `Unsupported type: ${contentType}` });
  }
  if (filePart.data.byteLength > MAX_BYTES) {
    throw createError({ statusCode: 413, statusMessage: 'File exceeds 5 MB limit' });
  }

  const ext = contentType.split('/')[1].replace('jpeg', 'jpg');
  const key = `logos/${Date.now()}.${ext}`;

  await R2.put(key, new Uint8Array(filePart.data), { httpMetadata: { contentType } });

  const origin = getRequestURL(event).origin;
  return { url: `${origin}/logos/${key.replace('logos/', '')}` };
});
