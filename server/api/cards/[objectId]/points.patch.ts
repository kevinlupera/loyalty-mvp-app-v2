export default defineEventHandler(async (event) => {
  const { DB } = event.context.cloudflare.env;
  const env = event.context.cloudflare.env as Env;
  const { points } = await readBody<{ points: number }>(event);
  if (points === undefined) throw createError({ statusCode: 400, statusMessage: 'points required' });

  const card = await dbGetCard(DB, getRouterParam(event, 'objectId')!);
  if (!card) throw createError({ statusCode: 404, statusMessage: 'Card not found' });

  const wallet = getWallet(env as { GOOGLE_ISSUER_ID: string; GOOGLE_SERVICE_ACCOUNT?: string });
  if (wallet) {
    try { await wallet.updatePoints(card.objectSuffix, points); }
    catch (e) { console.error('Wallet points error:', e); }
  }

  card.points = points;
  await dbSaveCard(DB, card);
  return card;
});
