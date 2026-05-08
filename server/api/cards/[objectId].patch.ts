export default defineEventHandler(async (event) => {
  const { DB } = event.context.cloudflare.env;
  const env = event.context.cloudflare.env as Env;
  const card = await dbGetCard(DB, getRouterParam(event, 'objectId')!);
  if (!card) throw createError({ statusCode: 404, statusMessage: 'Card not found' });

  const body = await readBody<{ name?: string; backgroundColor?: string; accountHolderName?: string; email?: string }>(event);
  const wallet = getWallet(env as { GOOGLE_ISSUER_ID: string; GOOGLE_SERVICE_ACCOUNT?: string });

  if (wallet && (body.name || body.backgroundColor)) {
    try {
      await wallet.upsertClass(card.classSuffix, body.name ?? card.name, body.backgroundColor ?? card.backgroundColor);
    } catch {}
  }
  if (wallet && body.accountHolderName) {
    try {
      await wallet.upsertObject(card.classSuffix, card.objectSuffix, {
        accountHolderName: body.accountHolderName,
        barcodeValue: card.barcodeValue ?? '',
        points: card.points,
      });
    } catch {}
  }

  if (body.name) card.name = body.name;
  if (body.backgroundColor) card.backgroundColor = body.backgroundColor;
  if (body.accountHolderName) card.accountHolderName = body.accountHolderName;
  if (body.email !== undefined) card.email = body.email || undefined;

  await dbSaveCard(DB, card);
  return card;
});
