export default defineEventHandler(async (event) => {
  const { DB } = event.context.cloudflare.env;
  const settings = await dbGetSettings(DB);
  return settings ?? null;
});
