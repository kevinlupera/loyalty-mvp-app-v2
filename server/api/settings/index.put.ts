import type { LoyaltySettings } from '../../../app/composables/useSettings';

export default defineEventHandler(async (event) => {
  const { DB } = event.context.cloudflare.env;
  const body = await readBody<LoyaltySettings>(event);
  if (!body) throw createError({ statusCode: 400, statusMessage: 'Body required' });
  await dbSaveSettings(DB, body);
  return body;
});
